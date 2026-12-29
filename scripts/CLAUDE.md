# CLAUDE.md - Maintenance Scripts

Utility scripts for Claude Code infrastructure automation.

## Scripts

| Script | Purpose |
|--------|---------|
| `generate-claude-completion-simple.sh` | **The one in use.** Generates zsh completions for Claude CLI from `--help` output → `~/.zfunc/_claude` (not the source tree, #542); run by `run_onchange_update-claude-completion.sh.tmpl` on every `chezmoi apply` |
| `generate-claude-completion.sh` | Older, unwired alternative that still writes `_claude` into the source tree's `dot_zfunc/`, where it is no longer tracked. Nothing invokes it; running it by hand leaves an untracked file in the checkout |
| `migrate-command-namespaces.sh` | **Historical.** One-shot migration of the repo's slash commands from a flat structure to namespaces ([ADR-0005](../docs/adrs/0005-namespace-based-command-organization.md)). No current target: commands now come from the plugin marketplace and the repo no longer has a commands directory |
| `update-command-references.sh` | **Historical.** Companion to the migration above, rewriting markdown references to the namespaced command paths. No current target, for the same reason |
| `migrate-api-tokens-to-fnox.sh` | One-shot move of `~/.api_tokens` into the OS keychain through fnox, plus the `~/.claude.json` MCP entries that read tokens from the environment ([ADR-0026](../docs/adrs/0026-api-tokens-in-os-keychain-via-fnox.md)). `--dry-run` lists what it would do; values are never printed |
| `api-keys.sh` | Tests the API keys fnox reads from Google Secret Manager and rotates one (store, read back, GitHub Actions secrets, disable old versions). Run through `just -g key-check` / `just -g key-rotate NAME`; the header lists the options. Tests: `tests/test-api-keys.sh` |
| `smoke-test-docker.sh` | Docker-based smoke tests for dotfiles |
| `check-doc-references.py` | Flag docs that reference scripts/paths/links no longer in the repo (advisory pre-commit hook; strict via `mise run lint:docs`). See `.doc-reference-allow` for scoping and `scripts/tests/test-check-doc-references.sh` for the contract. |
| `claude-perms-sweep.py` | Ensure permission allow-rules exist in every repo's **committed** `.claude/settings.json` — the only place rules reach Claude Code web/remote. Discovers repos from GitHub (not local clones) and patches via the API, so dirty trees and feature-branch checkouts are untouched. Dry-run by default; driven by `just -g claude-perms-sweep <scope> <rules>`. |

All shell scripts support `--help`. Run `shellcheck scripts/*.sh` to lint.
