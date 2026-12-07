#!/usr/bin/env bash
# description: Move ~/.api_tokens into the OS keychain with scripts/migrate-api-tokens-to-fnox.sh (ADR-0026); deleting the file and rotating the tokens stay manual
# os: any
# commit: laurigates/dotfiles@ccf17e7e4a95
# refs: laurigates/dotfiles#649 laurigates/dotfiles#652
# added: 2026-11-29
# expires: 2027-05-29
#
# Before answering y: `chezmoi apply ~/.config/fnox ~/.zshenv
# ~/.config/mise/config.toml ~/.local/bin/fnox-mcp-header`, `mise install
# fnox`, and close other Claude Code sessions (they rewrite ~/.claude.json).
# apply runs the script, which never prints values and is safe to re-run. It
# leaves ~/.api_tokens in place, so this migration stays pending until the
# file is deleted after the checks in #649 pass.
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

SCRIPT="$(cd "$(dirname "$0")/.." && pwd)/scripts/migrate-api-tokens-to-fnox.sh"

migration_check() { found_paths "$HOME/.api_tokens"; }

migration_apply() {
    present "$HOME/.api_tokens" || return 0
    # An empty file holds no tokens: nothing to store, nothing to rotate.
    if [ ! -s "$HOME/.api_tokens" ]; then
        rm -f "$HOME/.api_tokens"
        echo "✓ removed ~/.api_tokens (empty, no tokens to move)"
        return 0
    fi
    bash "$SCRIPT"
    cat <<'EOF'
Remaining by hand (laurigates/dotfiles#649):
  1. New shell: fnox check; in Claude Code check /mcp; telegram-check
  2. rm ~/.api_tokens
  3. Rotate the tokens (gitleaks dir ~/.claude/projects --redact shows which leaked)
EOF
}

migration_main "$@"
