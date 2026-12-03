#!/usr/bin/env bash
# Regression test for run_after_20-repos-claude-config.sh, which turns ~/repos
# into a checkout of laurigates/repos-claude-config in place.
#
# A local bare repo stands in for GitHub: its main has a default-deny .gitignore
# (as the real repo's) and one tracked file, `justfile`. Each case runs the
# script in a clean environment against a scratch "repos" dir. Assertions:
#
#   1. an unreachable URL prints one line, exits 0 and leaves the dir untouched
#   2. a dir holding a project repo and an untracked CLAUDE.md is checked out:
#      HEAD is origin/main, main tracks origin/main, git status is clean
#   3. a second run prints nothing and exits 0
#   4. a file at a tracked path stops the checkout: exit 1, the file keeps its
#      content, HEAD stays unborn
#   5. moving that file away lets the next run finish the checkout
#   6. a repos dir inside another git repo is still set up as its own repo
#   7. a reachable remote without a main branch is treated as unreachable
#   8. an existing ~/repos/.git whose origin is another repo stops the run:
#      exit 1, origin unchanged, both URLs named (#644 point 3), with or
#      without a checked-out HEAD
#   9. the same repo under another URL form (SSH vs HTTPS) counts as done
#  10. an unreachable remote with gh authenticated runs `gh auth setup-git`
#      once and retries (#644 point 1); with gh unauthenticated it does not
#
# `gh` is a stub first on PATH: GH_AUTHED=1 makes `auth status` succeed, and
# `auth setup-git` logs the call and runs $GH_SETUP_GIT_DO (a stand-in for the
# credential helper that makes the remote reachable).

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
CHEZMOI_DIR="$(dirname "$SCRIPT_DIR")"
BOOTSTRAP="$CHEZMOI_DIR/run_after_20-repos-claude-config.sh"

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

pass_count=0
fail_count=0
log_test() { echo -e "${YELLOW}TEST:${NC} $*"; }
log_pass() { echo -e "${GREEN}✓ PASS:${NC} $*"; pass_count=$((pass_count + 1)); }
log_fail() { echo -e "${RED}✗ FAIL:${NC} $*"; fail_count=$((fail_count + 1)); }

scratch="$(mktemp -d)"
trap 'rm -rf "$scratch"' EXIT

g() { env -i HOME="$scratch/home" PATH="$PATH" GIT_CONFIG_NOSYSTEM=1 \
        GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.com \
        GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.com git "$@"; }

mkdir -p "$scratch/home" "$scratch/bin"
cat >"$scratch/bin/gh" <<'SH'
#!/bin/sh
case "$*" in
    "auth status") [ "${GH_AUTHED:-0}" = 1 ] ;;
    "auth setup-git") echo "gh auth setup-git" >>"$GH_LOG"; [ -z "${GH_SETUP_GIT_DO:-}" ] || sh -c "$GH_SETUP_GIT_DO" ;;
    *) echo "unexpected gh $*" >&2; exit 1 ;;
esac
SH
chmod +x "$scratch/bin/gh"
GH_LOG="$scratch/gh.log"
: >"$GH_LOG"
seed="$scratch/seed"
g init -q -b main "$seed"
printf '/*\n!/.gitignore\n!/justfile\n' >"$seed/.gitignore"
printf 'default:\n    @echo ok\n' >"$seed/justfile"
g -C "$seed" add .gitignore justfile
g -C "$seed" commit -qm seed
g clone -q --bare "$seed" "$scratch/remote.git"
URL="file://$scratch/remote.git"

# run_bootstrap <dir> [url] -> sets $out and $rc
run_bootstrap() {
    set +e
    out="$(env -i HOME="$scratch/home" PATH="$scratch/bin:$PATH" GIT_CONFIG_NOSYSTEM=1 \
        GH_LOG="$GH_LOG" GH_AUTHED="${GH_AUTHED:-0}" GH_SETUP_GIT_DO="${GH_SETUP_GIT_DO:-}" \
        REPOS_CLAUDE_CONFIG_DIR="$1" REPOS_CLAUDE_CONFIG_URL="${2:-$URL}" \
        bash "$BOOTSTRAP" 2>&1)"
    rc=$?
    set -e
}

log_test "1. unreachable URL"
repos="$scratch/case1/repos"
mkdir -p "$repos"
run_bootstrap "$repos" "file://$scratch/missing.git"
if [ "$rc" -eq 0 ] && [ ! -e "$repos/.git" ] && [ "$(printf '%s\n' "$out" | wc -l)" -eq 1 ]; then
    log_pass "exit 0, one line, no .git: $out"
else
    log_fail "rc=$rc, .git present=$([ -e "$repos/.git" ] && echo yes || echo no), output: $out"
fi

log_test "2. checkout beside a project repo and an untracked CLAUDE.md"
repos="$scratch/case2/repos"
mkdir -p "$repos/org"
g init -q "$repos/org/project"
echo "rendered by chezmoi" >"$repos/CLAUDE.md"
run_bootstrap "$repos"
head="$(g -C "$repos" rev-parse HEAD 2>/dev/null || true)"
want="$(g -C "$scratch/remote.git" rev-parse main)"
upstream="$(g -C "$repos" rev-parse --abbrev-ref '@{upstream}' 2>/dev/null || true)"
dirty="$(g -C "$repos" status --porcelain)"
if [ "$rc" -eq 0 ] && [ "$head" = "$want" ] && [ "$upstream" = origin/main ] && [ -z "$dirty" ]; then
    log_pass "HEAD=origin/main, tracking, clean"
else
    log_fail "rc=$rc head=$head want=$want upstream=$upstream dirty='$dirty' output: $out"
fi

log_test "3. second run is silent"
run_bootstrap "$repos"
if [ "$rc" -eq 0 ] && [ -z "$out" ]; then
    log_pass "exit 0, no output"
else
    log_fail "rc=$rc output: $out"
fi

log_test "4. a file at a tracked path stops the checkout"
repos="$scratch/case4/repos"
mkdir -p "$repos"
echo "mine" >"$repos/justfile"
run_bootstrap "$repos"
if [ "$rc" -eq 1 ] && [ "$(cat "$repos/justfile")" = mine ] \
    && ! g -C "$repos" rev-parse -q --verify HEAD >/dev/null; then
    log_pass "exit 1, file kept, HEAD unborn"
else
    log_fail "rc=$rc justfile='$(cat "$repos/justfile")' output: $out"
fi

log_test "5. after moving the file, the next run finishes"
mv "$repos/justfile" "$scratch/justfile.mine"
run_bootstrap "$repos"
if [ "$rc" -eq 0 ] && [ "$(g -C "$repos" rev-parse HEAD)" = "$want" ]; then
    log_pass "resumed from the unborn HEAD"
else
    log_fail "rc=$rc output: $out"
fi

log_test "6. repos dir inside another git repo"
g init -q "$scratch/case6"
repos="$scratch/case6/repos"
mkdir -p "$repos"
run_bootstrap "$repos"
top="$(g -C "$repos" rev-parse --show-toplevel 2>/dev/null || true)"
if [ "$rc" -eq 0 ] && [ "$top" = "$(cd "$repos" && pwd -P)" ]; then
    log_pass "own repo at $repos"
else
    log_fail "rc=$rc toplevel=$top output: $out"
fi

log_test "7. reachable remote without a main branch"
g clone -q --bare "$seed" "$scratch/trunk.git"
g -C "$scratch/trunk.git" branch -q -m main trunk
repos="$scratch/case7/repos"
mkdir -p "$repos"
run_bootstrap "$repos" "file://$scratch/trunk.git"
if [ "$rc" -eq 0 ] && [ ! -e "$repos/.git" ] && [ "$(printf '%s\n' "$out" | wc -l)" -eq 1 ]; then
    log_pass "exit 0, one line, no .git: $out"
else
    log_fail "rc=$rc, .git present=$([ -e "$repos/.git" ] && echo yes || echo no), output: $out"
fi

log_test "8a. existing .git with another origin, unborn HEAD"
repos="$scratch/case8a/repos"
mkdir -p "$repos"
g init -q -b main "$repos"
g -C "$repos" remote add origin https://github.com/someone/else.git
run_bootstrap "$repos"
origin="$(g -C "$repos" remote get-url origin)"
if [ "$rc" -eq 1 ] && [ "$origin" = https://github.com/someone/else.git ] \
    && printf '%s' "$out" | grep -qF someone/else && printf '%s' "$out" | grep -qF "$URL"; then
    log_pass "exit 1, origin kept: $out"
else
    log_fail "rc=$rc origin=$origin output: $out"
fi

log_test "8b. existing checkout with another origin"
repos="$scratch/case8b/repos"
g clone -q "$seed" "$repos"
run_bootstrap "$repos"
origin="$(g -C "$repos" remote get-url origin)"
if [ "$rc" -eq 1 ] && [ "$origin" = "$seed" ] && printf '%s' "$out" | grep -qF "$seed"; then
    log_pass "exit 1, origin kept: $out"
else
    log_fail "rc=$rc origin=$origin output: $out"
fi

log_test "9. same repo under its SSH URL counts as done"
repos="$scratch/case9/repos"
g clone -q "$seed" "$repos"
g -C "$repos" remote set-url origin git@github.com:laurigates/repos-claude-config.git
run_bootstrap "$repos" https://github.com/laurigates/repos-claude-config.git
if [ "$rc" -eq 0 ] && [ -z "$out" ]; then
    log_pass "exit 0, no output"
else
    log_fail "rc=$rc output: $out"
fi

log_test "10a. unreachable remote, gh authenticated: setup-git then retry"
repos="$scratch/case10/repos"
mkdir -p "$repos"
: >"$GH_LOG"
GH_AUTHED=1 GH_SETUP_GIT_DO="cp -R '$scratch/remote.git' '$scratch/late.git'" \
    run_bootstrap "$repos" "file://$scratch/late.git"
if [ "$rc" -eq 0 ] && [ "$(grep -c 'setup-git' "$GH_LOG")" -eq 1 ] \
    && [ "$(g -C "$repos" rev-parse HEAD 2>/dev/null)" = "$want" ]; then
    log_pass "setup-git ran once, checkout finished"
else
    log_fail "rc=$rc gh log='$(cat "$GH_LOG")' output: $out"
fi

log_test "10b. unreachable remote, gh unauthenticated: no setup-git"
repos="$scratch/case10b/repos"
mkdir -p "$repos"
: >"$GH_LOG"
run_bootstrap "$repos" "file://$scratch/missing.git"
if [ "$rc" -eq 0 ] && [ ! -s "$GH_LOG" ] && [ ! -e "$repos/.git" ]; then
    log_pass "exit 0, gh left alone"
else
    log_fail "rc=$rc gh log='$(cat "$GH_LOG")' output: $out"
fi

echo
echo "Passed: $pass_count  Failed: $fail_count"
[ "$fail_count" -eq 0 ]
