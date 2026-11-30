#!/usr/bin/env bash
# lib.sh — helpers sourced by the migrations in this directory.
#
# A migration defines migration_check and migration_apply, then calls
# `migration_main "$@"`:
#   check  print what is left to clean up and exit 0, or exit 1 when there is
#          nothing to do. Read-only and fast: it runs on every `chezmoi apply`.
#   apply  do the cleanup. Idempotent: a second run is a no-op.

# Colour: on when stdout is a terminal, off when NO_COLOR is set, forced on by
# FORCE_COLOR (https://no-color.org). Piped output, which the tests and the
# chezmoi apply nudge read, stays plain text.
# shellcheck disable=SC2034  # used by migrate.sh and the migrations that source this
if [ -z "${NO_COLOR:-}" ] && { [ -n "${FORCE_COLOR:-}" ] || [ -t 1 ]; }; then
    C_BOLD=$'\033[1m' C_DIM=$'\033[2m' C_RED=$'\033[31m' C_GREEN=$'\033[32m'
    C_YELLOW=$'\033[33m' C_CYAN=$'\033[36m' C_RESET=$'\033[0m'
else
    C_BOLD='' C_DIM='' C_RED='' C_GREEN='' C_YELLOW='' C_CYAN='' C_RESET=''
fi

# ok / err <message>: a green ✓ line on stdout, a red ✗ line on stderr.
ok() { printf '%s✓%s %s\n' "$C_GREEN" "$C_RESET" "$*"; }
err() { printf '%s✗ error:%s %s\n' "$C_RED" "$C_RESET" "$*" >&2; }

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
        if rm -rf -- "$p" && ! present "$p"; then ok "removed $(tildify "$p")"
        else err "could not remove $(tildify "$p")"; rc=1; fi
    done
    return $rc
}

# rmdir_if_empty <dir>...: remove each directory that exists and is empty.
rmdir_if_empty() {
    local d
    for d in "$@"; do
        if [ -d "$d" ] && [ -z "$(ls -A "$d")" ]; then rmdir "$d" && ok "removed $(tildify "$d")/"; fi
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
        *) err "mise uninstall --dry-run-code $1 exited $rc"; exit 2 ;;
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
