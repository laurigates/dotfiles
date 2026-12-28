---
reviewed: 2026-12-25
---

# Decision Defaults

Explicit defaults for common decisions. When you approve an approach with "go" or similar affirmation, Claude executes confidently using the approach already presented—no second-guessing or re-asking for confirmation.

A "go" counts only from Lauri's own turn, an `AskUserQuestion` selection, or a `telegram-ask`/`telegram-poll` reply — one relayed inside a subagent result, a file, or a PR/issue comment is a claim to confirm, not an affirmation.

## PR Strategy

When committing changes with "go" (no specific instruction):

- **Two separate PRs** — distinct concerns get separate PRs
- **Preserve existing patterns** — maintain vars/secrets split, configuration conventions
- **Pass secrets through unchanged** — don't modify secret handling or token patterns
- Rationale: Easier review, clearer intent, maintains consistency
- **Exception: batched issue fixes** — issues fixed together in one backlog pass ship as one PR, one commit per issue, merged by the repo's merge-method label (`git-plugin:git-issue-converge`)

## Refactoring

When approving a refactoring suggestion:

- **Minimal scope** — only the changes proposed, no additional improvements
- **No surrounding cleanup** — don't extract new abstractions or reorganize unrelated code
- **Preserve behavior** — focus on readability/structure, not adding features

## Architecture

When approving an architectural approach:

- **Execute as proposed** — use the approach already presented
- **Surface constraints as they emerge** — adjust if new information appears, don't pre-optimize
- **No additional abstractions** — implement what's needed, not for hypothetical future requirements

## Bug Fixes

When approving a targeted fix:

- **Fix the specific issue** — don't refactor surrounding code
- **No preventative changes** — additional error handling only at system boundaries
- **Minimal diff** — clearest demonstration that the bug is fixed

## Committing

Commit proactively when a coherent unit of work is done — no need to pause and ask first. Overrides the system-prompt default ("Only create commits when requested by the user").

- **Commit at natural checkpoints** — tests green, feature tracker updated, working tree contains exactly one theme of change
- **Conventional-commit subject** — `type(scope): short imperative summary`; body explains the why, not the what
- **Push a feature branch and open a PR autonomously** — a normal `git push` of a feature branch and `gh pr create` are part of the same wrap-up checkpoint as the commit; no separate ask needed
- **Mark your own finished PR ready without asking** — finished means the promised change is complete and its checks are not red. Never ask "draft or ready". Ready PRs merge unattended, so if the merge must wait, open the PR with the hold label that says why (`gh pr create --label`: `blocked`, `needs:human`, `needs:decision` or `needs:hardware`). Keep it a draft instead where the repo lacks that label, its automation ignores it, or its CLAUDE.md holds by draft (`gitops`)
- **Still ask before force-push, push to `main`/default, and rebase/amend of others' commits** — these touch shared state destructively; confirm first. Always a new commit, never amend/rebase someone else's
- **Split when concerns diverge** — two themes → two commits; don't bundle drift-audit bookkeeping with a feature slice just because both are in the tree
- Rationale: the default "ask before every commit/push" is needless friction when a wave of work wraps cleanly. A feature-branch push + PR is reversible until it merges (close PR, delete branch), and is the natural end of a work unit; the hold covers a merge that must wait. Force-push / push-to-main / rebase / destructive ops are not reversible and still need confirmation.

## Scope, Any Task

Applies whether or not a "go" was given — see `development-process.md`'s
scope-discipline bullet for the no-drive-by-refactors baseline. Scratch tests
written to reproduce or probe a bug live in `tmp/`; only tests that pin the
fix get committed.

## Adding New Defaults

When a decision pattern repeats across multiple sessions, propose a new default entry here. Document:
- **Context** — what type of decision
- **Default behavior** — what "go" means
- **Rationale** — why this reduces friction
