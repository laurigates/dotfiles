# Small Change Requests Go Out as Suggested Changes

When a review of someone else's PR asks for a change that is small and
self-contained (a line, a comment, a deleted block, a matching doc edit), post
it as a GitHub suggested change, so the author applies it with the **Commit
suggestion** button instead of retyping it.

- **One review, several comments.** Post a single review through
  `gh api repos/<o>/<r>/pulls/<n>/reviews --method POST --input <file>` with
  `event: COMMENT`, `commit_id` set to the PR head SHA
  (`gh pr view <n> --json headRefOid`), and a `comments[]` entry per change:
  `path`, `line`, `side: RIGHT`, plus `start_line` / `start_side` for a range.
  Write the JSON to the scratchpad; the `gh` login is the reviewer.
- **The comment body carries a fenced `suggestion` block** holding the full
  replacement for the selected lines, indentation included. An empty block
  deletes the lines.
- **Only lines in the PR diff can carry a comment** (changed lines and the
  context around them). A change elsewhere goes in the review body as plain
  text and is said to be outside the diff.
- **Keep dependent edits together.** A removal that makes a doc line wrong gets
  a second suggestion on that line in the same review.
- **Anything needing judgment, several files, or a design choice** stays a
  normal comment.
- Post only when Lauri asked for a posted review; otherwise show the
  suggestions as a draft first.

Evidence: ForumViriumHelsinki/infrastructure#2856, 2026-12-08, where the
GitHub MCP review tools returned 401 and the `gh api` route above worked.
