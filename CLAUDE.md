# CLAUDE.md

Chezmoi dotfiles repository with cross-platform development environment configuration.

## ⚠️ Public Repository

This repo is **public** (`github.com/laurigates/dotfiles`). Never commit private information: secrets/API tokens (they live in the OS keychain via fnox, [ADR-0026](docs/adrs/0026-api-tokens-in-os-keychain-via-fnox.md)), personal hostnames/IPs, internal-only org facts, or machine-specific identifiers. Secret-adjacent files use the chezmoi `private_` prefix and stay out of templates that render to tracked output. When in doubt, leave it out — assume anything committed is world-readable and indexed.

## Work in a Worktree

Make changes to this repo in a Claude Code worktree, not in the main checkout —
enter one before the first edit of a change task. Reading, answering questions,
and running `chezmoi diff`/`status` do not need one.

Two mechanical reasons:

- `.claude/scripts/repos-sync-nudge.sh` auto-fast-forwards this checkout only
  when `git status --porcelain` is empty. Uncommitted work in the main checkout
  silently switches that freshness auto-pull off — the exact thing the nudge
  exists to keep running.
- `worktree.baseRef` is `fresh`, so a worktree branch starts from `origin/main`
  rather than from wherever this checkout happens to be sitting.

**Inside a worktree, chezmoi needs `--source`.** The source dir is pinned in
`~/.config/chezmoi/chezmoi.toml` and nothing in the environment overrides it —
`CHEZMOI_SOURCE_DIR` and `CHEZMOI_SOURCE` are both ignored, only the flag takes
effect. So a bare `chezmoi apply` from a worktree exits 0 having applied
**main's** content instead of the edits in front of you, with no error and no
empty result to notice. Use `just apply` / `just diff` / `just status` (or
`mise run apply`), which pass `--source "$(git rev-parse --show-toplevel)"` for
you; `exact_dot_claude/hooks/executable_chezmoi-worktree-source-guard.sh` warns
when a bare one slips through.

**From a worktree, apply named targets, never the whole tree.**
`private_dot_config/chezmoi/chezmoi.toml.tmpl` renders
`sourceDir = {{ .chezmoi.sourceDir | quote }}`, and `--source` sets that value,
so a full `just apply` (no target) from a worktree rewrites
`~/.config/chezmoi/chezmoi.toml` to point at the worktree. Every later bare
`chezmoi` command then reads a worktree that is about to be removed. Test with
`just apply ~/.zshrc` (named targets), and run the full apply from the main
checkout after the merge. A `sourceDir` line in
`chezmoi --source "$PWD" diff ~/.config/chezmoi/chezmoi.toml` is the tell.

## Chezmoi Quick Reference

- **Source directory**: `~/.local/share/chezmoi/` (always edit here)
- **Target locations**: `~/.*` (never edit directly)
- **Essential commands**: `chezmoi diff`, `chezmoi apply --dry-run`, `chezmoi apply`
- **Cross-platform**: Templates handle OS/arch differences; Chezmoi Expert skill provides guidance

### Claude Code Directories

Two distinct `.claude/`-shaped directories exist here:

- `exact_dot_claude/` — chezmoi source for the user-global `~/.claude/` tree (exact-match semantics; orphaned files auto-removed). Edit source here, then run `chezmoi apply -v ~/.claude` to sync. A PostToolUse hook (`exact_dot_claude/hooks/chezmoi-workflow-nudge.sh`) reminds you to apply after edits under this path.
- `.claude/` at the repo root — project-scoped Claude Code config for working inside *this* repo: `settings.json` (permissions allowlist, pinned plugins, hooks), `rules/`, `skills/`, `scripts/`. Commands and agents come from the plugin marketplace (see [Plugins](#plugins)). Tracked in git. Only per-machine runtime state (`sessions/`, `projects/`, `todos/`, `.credentials*`) is gitignored.

## Plugins

Managed in [laurigates/claude-plugins](https://github.com/laurigates/claude-plugins). Use `just plugins-*` recipes for bulk management. The provider ↔ consumer symbiosis between the two repos, and the `just` module/group layout, are diagrammed in [`docs/justfile-architecture.md`](docs/justfile-architecture.md).

## MCP Servers

Managed per-project in `.mcp.json`. Registry of available servers in `.chezmoidata.toml` under `[mcp_servers]`. Use `/configure-mcp` for guided setup.

## Linting

Test tiers, commands, and when to run each: `.claude/rules/testing.md`. The
`mise run lint*` tasks live in the repo-root `.mise.toml`, so they run in the
checkout or worktree you invoke them from.

## Key Files & Directories

- `.chezmoidata.toml` — Template data (MCP servers, Claude hooks, platform data)
- `.chezmoidata/` — Split-out template data: `packages.toml` (profile-based Homebrew registry), `profiles.toml` (profile activation flags), `uv_tools.toml`, `completions.toml`
- `dot_zshrc.tmpl`, `dot_zshenv.tmpl` — Zsh shell configuration
- `private_dot_config/mise/config.toml.tmpl` — global mise tool versions, env, and tasks that do not read this repo
- `.mise.toml` — chezmoi and shellcheck pins, and the tasks for working in this repo (lint, test, apply, …)
- `private_dot_config/nvim/` — Neovim setup (see `nvim/CLAUDE.md`)
- `private_dot_config/private_fish/` — Fish shell (experimental)
- `migrations/` — one-off per-machine cleanups `chezmoi apply` cannot do (ignored targets, retired tools/LaunchAgents); `just migrate` prompts for each, every script names its commit and issue and expires after six months (see `migrations/README.md`). A PR that leaves an "on each machine, run …" step adds a migration instead
- `justfile` — Task runner recipes (`just --list`); shared modules in `private_dot_config/just/*.just` (see `docs/justfile-architecture.md`)
- No `mise.lock` is committed; the CI toolchain is pinned to exact versions instead, enforced by `tests/test-ci-pins.sh`. What is pinned and what still floats: the 2026-10 note in [ADR-0002](docs/adrs/0002-unified-tool-version-management-mise.md)

## CI Pipeline

- **smoke.yml** — Linting on Ubuntu; build + zsh smoke test on Ubuntu and macOS (see [ADR-0017](docs/adrs/0017-ci-platform-coverage.md))
- **claude.yml** — AI-assisted dev with auto plugin install from [laurigates/claude-plugins](https://github.com/laurigates/claude-plugins)

## Blueprint Documentation

PRD in `docs/prds/`, ADRs in `docs/adrs/` ([index](docs/adrs/README.md)), PRPs in `docs/prps/`; layout in `docs/blueprint/README.md`.

## Sub-documentation

- `exact_dot_claude/CLAUDE.md` — Claude Code design and directory structure
- `private_dot_config/CLAUDE.md` — Application configuration
- `private_dot_config/nvim/CLAUDE.md` — Neovim configuration
- `scripts/CLAUDE.md` — Maintenance scripts
- `docs/blueprint/README.md` — Blueprint structure overview

## Security & Release

See `exact_dot_claude/exact_rules/security.md` and `exact_dot_claude/exact_rules/release-please.md`. Quick: API tokens in the OS keychain via fnox, private files use `private_` prefix, never manually edit `CHANGELOG.md`. Remember this repo is public — see [⚠️ Public Repository](#️-public-repository) above.
