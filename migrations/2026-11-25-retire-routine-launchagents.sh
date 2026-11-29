#!/usr/bin/env bash
# description: Unload and delete the retired repos-claude-config routine LaunchAgents (plugins-audit, branch-audit, worktree-audit, fvh-triage, ai-review-runaway)
# os: darwin
# commit: laurigates/repos-claude-config@1551000a2e20 laurigates/repos-claude-config@a2210d35e1ca
# refs: laurigates/repos-claude-config#185 laurigates/repos-claude-config#153 laurigates/repos-claude-config#138
# added: 2026-11-29
# expires: 2027-05-29
#
# The plists in ~/Library/LaunchAgents are symlinks into ~/repos/.routines;
# once ~/repos is pulled they dangle. nblm-audit is not retired yet
# (repos-claude-config#178) and is left alone. The portfolio taskwarrior tasks
# for these jobs are closed by hand (repos-claude-config#185).
set -euo pipefail
# shellcheck source=migrations/lib.sh
. "$(dirname "$0")/lib.sh"

LA="$HOME/Library/LaunchAgents"
jobs=(plugins-audit branch-audit worktree-audit fvh-triage ai-review-runaway)

migration_check() {
    local j rc=1
    for j in "${jobs[@]}"; do
        if launch_agent_loaded "com.lgates.$j"; then echo "loaded: com.lgates.$j"; rc=0; fi
        found_paths "$LA/com.lgates.$j.plist" && rc=0
    done
    return $rc
}

# A job that fails to unload keeps its plist, and apply fails so the
# migration stays pending.
migration_apply() {
    local j rc=0
    for j in "${jobs[@]}"; do
        if launch_agent_loaded "com.lgates.$j"; then
            if launchctl bootout "gui/$(id -u)/com.lgates.$j"; then echo "unloaded com.lgates.$j"
            else echo "error: could not unload com.lgates.$j" >&2; rc=1; continue; fi
        fi
        remove_paths "$LA/com.lgates.$j.plist" || rc=1
    done
    return $rc
}

migration_main "$@"
