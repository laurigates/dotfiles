#!/usr/bin/env bash
# Regression test for exact_dot_claude/hooks/executable_chezmoi-worktree-source-guard.sh.
#
# The hook adds a heads-up (never blocks) when a bare `chezmoi apply|diff|status`
# runs while the session stands in a Claude Code worktree, because chezmoi's
# pinned source dir makes it operate on main's content. Pinned here:
#   1. Local chezmoi commands at a command position warn: bare, after `;`/`&&`,
#      inside $( ), and inside a bash -c wrapper.
#   2. No warning for --source, a cwd outside a worktree, prose that merely
#      mentions "chezmoi apply", and chezmoi run on another machine over
#      ssh/mosh, including a `; chezmoi status` inside the quoted remote
#      command (#629). A local chezmoi after the ssh call still warns.
#
# The hook reads only its stdin JSON, so no stubs or HOME isolation are needed.
# shellcheck disable=SC2016 # the commands under test carry literal $( ) text
set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(dirname "$SCRIPT_DIR")"
HOOK="${HOOK:-$REPO_DIR/exact_dot_claude/hooks/executable_chezmoi-worktree-source-guard.sh}"

RED=$'\033[0;31m'; GREEN=$'\033[0;32m'; NC=$'\033[0m'
pass_count=0; fail_count=0

command -v jq >/dev/null 2>&1 || { echo "SKIP: jq not installed"; exit 0; }
[ -f "$HOOK" ] || { echo "FAIL: hook not found: $HOOK"; exit 1; }

WT_CWD="/home/u/.local/share/chezmoi/.claude/worktrees/feature-x"

# check <desc> <command> <warn|silent> [cwd]
check() {
    local desc="$1" cmd="$2" want="$3" cwd="${4:-$WT_CWD}" out rc got
    out=$(jq -n --arg cmd "$cmd" --arg cwd "$cwd" '{tool_name:"Bash", cwd:$cwd, tool_input:{command:$cmd}}' | bash "$HOOK" 2>&1)
    rc=$?
    if [ -n "$out" ]; then got=warn; else got=silent; fi
    if [ "$rc" -eq 0 ] && [ "$got" = "$want" ]; then
        echo "${GREEN}PASS${NC}: $desc ($got)"
        pass_count=$((pass_count + 1))
    else
        echo "${RED}FAIL${NC}: $desc — expected $want and exit 0, got $got and exit $rc"
        printf '%s\n' "$out" | sed 's/^/    /'
        fail_count=$((fail_count + 1))
    fi
}

# --- 1. local chezmoi in a worktree: WARN -----------------------------------
check "bare chezmoi apply warns" 'chezmoi apply ~/.zshrc' warn
check "chezmoi status after && warns" 'git status && chezmoi status' warn
check "chezmoi diff inside \$( ) warns" 'echo "$(chezmoi diff)"' warn
check "chezmoi apply inside bash -c warns" "bash -c 'chezmoi apply'" warn
check "local chezmoi after an ssh call still warns" \
    "ssh host 'uptime'; chezmoi status" warn
check "local chezmoi after an ssh call with an unquoted remote command still warns" \
    'ssh host uptime && chezmoi diff' warn

# --- 2. nothing to warn about: SILENT ---------------------------------------
check "--source is explicit" 'chezmoi apply --source "$(git rev-parse --show-toplevel)" ~/.zshrc' silent
check "cwd outside a worktree" 'chezmoi apply' silent /home/u/.local/share/chezmoi
check "prose mentioning chezmoi apply" 'git commit -m "docs: explain chezmoi apply"' silent
check "ssh remote command with ; chezmoi status inside the quotes (#629)" \
    "ssh host 'chezmoi apply --force --exclude=scripts; echo done; chezmoi status'" silent
check "ssh remote command in double quotes" \
    'ssh -p 2222 user@host "cd /tmp && chezmoi diff"' silent
check "ssh with an unquoted remote chezmoi command" 'ssh host chezmoi status' silent
check "mosh remote command" "mosh host -- sh -c 'chezmoi apply'" silent
check "ssh after a separator" "cd /tmp && ssh host 'x; chezmoi apply'" silent

echo ""
echo "Passed: $pass_count, Failed: $fail_count"
[ "$fail_count" -eq 0 ]
