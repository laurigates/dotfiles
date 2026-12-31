# CLAUDE.md

Personal configuration for Claude Code. Domain-specific skills and workflows are provided by plugins.

Config marker: basalt-heron

## Core

- Use Skills proactively — see `rules/skill-and-agent-catalog-check.md` for when to re-check the catalog and how to brief subagents with matched skills/agents.
- Before depending on a heavy single-purpose tool (GUI app, bundled runtime, non-cross-platform binary), always evaluate a transparent DIY reimplementation first — see `rules/prefer-diy-over-heavy-dependency.md`. Not a mandate to always DIY, but the evaluation itself is never optional.

## Git Workflow

- Record every follow-up before the PR closes, in as few issues as possible: fix small ones in the PR, put checks that need hardware or a person on the repo's verification-queue issue, and file the rest as one rollup issue per PR, linked from the PR description. A follow-up that exists only in a PR description or in the conversation is lost once the PR is merged and closed. See the "Route follow-ups" bullet in `rules/development-process.md`.
  - Exception: a follow-up that waits on a condition visible in the source (a list outgrowing a limit, an enum gaining a member, a version bump) goes in the same PR as a tripwire test that fails when the condition comes true, not as an issue — see `testing-plugin:test-tripwire`.
- Closing keywords (`Fixes #N`, `Closes #N`) go in the PR body only; commit messages use `Refs #N`. A keyword in a commit message closes the issue when the commit lands on the default branch, whatever the PR body says. The `no-closing-keywords` commit-msg hook (laurigates/.github) rejects it.

## Debugging

When debugging issues, do not assume the root cause without evidence. Verify hypotheses against logs, timestamps, and user-provided context before proposing fixes. If the user corrects your diagnosis, fully re-investigate rather than patching the original theory.

## PR Reviews

Verify review feedback against docs or source before acting on it — its **blockers** as much as its suggestions. A wrong "do not merge" kills good work silently and nothing downstream contradicts it, so control-test each blocker against the repo before it changes a merge decision. This bites hardest with a review delegated to another model, whose wrong findings arrive as well-formed as its right ones; when one contradicts the PR's own recorded measurements, re-derive them rather than splitting the difference. (Incident: `~/.local/share/chezmoi/docs/rules-evidence.md` § PR Reviews.)

## Tool Installation Priority

When installing new tools, prefer earlier options:

1. **mise** — primary tool manager for runtimes and CLI tools
   - Core: language runtimes (Python, Node, Go, Rust, Bun)
   - `pipx:` backend: Python CLI tools (runs via uvx)
   - `aqua:` backend: standalone CLI binaries with checksum verification
2. **uv tool install** — Python tools as isolated packages
3. **uv pip install** — Python libraries into active environment
4. **bun install -g** — JavaScript/TypeScript global packages
5. **cargo install** — Rust tools not available via aqua
6. **go install** — Go tools not available via aqua
7. **brew install** — system packages, GUI apps (casks), build dependencies; last resort for CLI tools

## Development Environment

- **Shell**: Zsh with Starship prompt and FZF integration
- **Editor**: Neovim with lazy.nvim and Mason LSP
- **Task runner**: `just` for project tasks; `mise run` for dotfiles tasks
- **Version control**: git with delta (diff pager), lazygit (TUI), gh (GitHub CLI)
- **Search**: rg (ripgrep), fd, ast-grep, fzf
- **Web search**: prefer `ketch search "<query>"` (local SearXNG, the backend pi uses); fall back to WebSearch when it returns thin results or SearXNG is down (`just -g searxng-up`)
- **Platform**: macOS (darwin/arm64) with Homebrew
- **Dotfiles**: chezmoi — always edit source at `~/.local/share/chezmoi/`, never target files
- **API tokens**: OS keychain via fnox, never exported or committed; `fnox exec --only NAME -- cmd` (see `rules/security.md`)

## Development Notes

- If a justfile exists, prefer its recipes (check `just --help`) over calling tools directly (e.g. use `just test` instead of `bun run test`); run `just --list` to discover recipes
- Global recipes also exist at `~/.config/just/justfile`, invokable from **any** directory via `just -g <recipe>` (source: `private_dot_config/just/*.just` in the dotfiles repo). Run `just -g --list` to discover them before re-deriving mechanical work (branch/worktree cleanup, PR and Renovate triage, plugins, MCP, settings, disk reclaim). Prefer an existing recipe over hand-rolling the equivalent (per the `offload-to-deterministic-substrate` rule).
