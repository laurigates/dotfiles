#!/usr/bin/env bash
# description: Uninstall software-design-plugin, deleted from the marketplace; its last skill is now code-quality-plugin:design-diy-vs-dependency
# os: any
# commit: laurigates/claude-plugins@dba6a54e
# refs: laurigates/claude-plugins#4267
# added: 2026-12-28
# expires: 2027-06-28
#
# Claude Code reports an installed plugin that left its marketplace as "failed
# to load". modify_settings.json merges over the live settings, so dropping the
# plugin there does not remove the key from ~/.claude/settings.json.
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

PLUGIN="software-design-plugin@laurigates-claude-plugins"
SETTINGS="$HOME/.claude/settings.json"
INSTALLED="$HOME/.claude/plugins/installed_plugins.json"

installed() {
    [ -f "$INSTALLED" ] || return 1
    jq -e --arg p "$PLUGIN" 'any(.plugins[$p][]?; .scope == "user")' "$INSTALLED" >/dev/null 2>&1
}

enabled_key() {
    [ -f "$SETTINGS" ] || return 1
    jq -e --arg p "$PLUGIN" '(.enabledPlugins // {}) | has($p)' "$SETTINGS" >/dev/null 2>&1
}

migration_check() {
    local rc=1
    if installed; then echo "Claude Code plugin $PLUGIN"; rc=0; fi
    if enabled_key; then echo "enabledPlugins key in $(tildify "$SETTINGS")"; rc=0; fi
    return $rc
}

migration_apply() {
    local new
    if installed; then claude plugin uninstall "$PLUGIN" </dev/null || return 1; fi
    if enabled_key; then
        new=$(jq --arg p "$PLUGIN" 'del(.enabledPlugins[$p])' "$SETTINGS") || return 1
        printf '%s\n' "$new" >"$SETTINGS" || return 1
        ok "removed the enabledPlugins key"
    fi
}

migration_main "$@"
