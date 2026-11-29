#!/usr/bin/env bash
# lib.sh — helpers sourced by the migrations in this directory.
#
# A migration defines migration_check and migration_apply, then calls
# `migration_main "$@"`:
#   check  print what is left to clean up and exit 0, or exit 1 when there is
#          nothing to do. Read-only and fast: it runs on every `chezmoi apply`.
#   apply  do the cleanup. Idempotent: a second run is a no-op.

# shellcheck disable=SC2088  # the ~ is display text, not a path to expand
tildify() { case "$1" in "$HOME"/*) echo "~/${1#"$HOME"/}" ;; *) echo "$1" ;; esac; }

present() { [ -e "$1" ] || [ -L "$1" ]; }

# found_paths <path>...: print each present path; exit 0 if any was present.
found_paths() {
    local p rc=1
    for p in "$@"; do
        if present "$p"; then tildify "$p"; rc=0; fi
    done
    return $rc
}

# remove_paths <path>...: remove each present path (files, dirs, symlinks).
# Fails if any removal failed, so the runner does not record the migration.
remove_paths() {
    local p rc=0
    for p in "$@"; do
        present "$p" || continue
        if rm -rf -- "$p" && ! present "$p"; then echo "removed $(tildify "$p")"
        else echo "error: could not remove $(tildify "$p")" >&2; rc=1; fi
    done
    return $rc
}

# rmdir_if_empty <dir>...: remove each directory that exists and is empty.
rmdir_if_empty() {
    local d
    for d in "$@"; do
        if [ -d "$d" ] && [ -z "$(ls -A "$d")" ]; then rmdir "$d" && echo "removed $(tildify "$d")/"; fi
    done
}

uv_tool_installed() {
    command -v uv >/dev/null 2>&1 || return 1
    local out
    out=$(uv tool list 2>/dev/null) || return 1
    grep -q "^$1 " <<<"$out"
}

# mise_tool_installed <backend:tool>: `--dry-run-code` exits 1 when there is
# something to uninstall and 0 when not. Any other status exits the migration
# with 2, which the runner reports as an error instead of guessing.
mise_tool_installed() {
    command -v mise >/dev/null 2>&1 || return 1
    local rc=0
    mise uninstall --all --dry-run-code "$1" >/dev/null 2>&1 || rc=$?
    case $rc in
        1) return 0 ;;
        0) return 1 ;;
        *) echo "error: mise uninstall --dry-run-code $1 exited $rc" >&2; exit 2 ;;
    esac
}

launch_agent_loaded() {
    command -v launchctl >/dev/null 2>&1 || return 1
    launchctl print "gui/$(id -u)/$1" >/dev/null 2>&1
}

migration_main() {
    case "${1:-}" in
        check) migration_check ;;
        apply) migration_apply ;;
        *) echo "usage: $0 check|apply" >&2; exit 2 ;;
    esac
}
