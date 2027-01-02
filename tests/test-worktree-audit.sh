#!/usr/bin/env bash
# Behaviour tests for the `worktree-audit` recipe in private_dot_config/just/git.just.
#
# `git worktree remove` deletes ignored files without a word, so a MERGED row
# must name them. The root scan must reach nested repos without walking
# dependency trees.
set -euo pipefail

ROOT=$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)
JUSTFILE="$ROOT/private_dot_config/just/git.just"
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT

fail=0
pass() { printf 'ok   %s\n' "$1"; }
bad() { printf 'FAIL %s\n' "$1"; fail=1; }

export GIT_AUTHOR_NAME=t GIT_AUTHOR_EMAIL=t@example.invalid GIT_COMMITTER_NAME=t GIT_COMMITTER_EMAIL=t@example.invalid
export GIT_CONFIG_GLOBAL=/dev/null GIT_CONFIG_NOSYSTEM=1

# A repo at $1 with one linked worktree, $2, level with origin/main.
make_repo() {
  git init -q --bare -b main "$T/origins/$2.git"
  git clone -q "$T/origins/$2.git" "$1" 2>/dev/null
  printf '%s\n' '.env' 'notes/' '__pycache__/' 'node_modules/' '.claude/worktrees/' >"$1/.gitignore"
  git -C "$1" add .gitignore
  git -C "$1" commit -qm init
  git -C "$1" push -q origin main
  git -C "$1" worktree add -q -b "$2" "$1/.claude/worktrees/$2" main
}
mkdir -p "$T/origins" "$T/root"
make_repo "$T/root/plain" clean-wt
make_repo "$T/root/a/b/c/nested" nested-wt
make_repo "$T/root/plain/node_modules/dep" vendored-wt

wt="$T/root/a/b/c/nested/.claude/worktrees/nested-wt"
mkdir -p "$wt/notes" "$wt/__pycache__"
echo s >"$wt/.env"; echo n >"$wt/notes/n.md"; echo c >"$wt/__pycache__/c.pyc"

mkdir -p "$T/bin"
printf '#!/usr/bin/env bash\nexit 1\n' >"$T/bin/gh"
chmod +x "$T/bin/gh"
export PATH="$T/bin:$PATH"
[ "$(command -v gh)" = "$T/bin/gh" ] || { echo "FAIL gh stub not first on PATH"; exit 1; }

out=$(just --justfile "$JUSTFILE" --working-directory "$T" worktree-audit "$T/root" 2>&1) || { echo "$out"; bad "recipe exited non-zero"; }
line() { grep -- "/$1 " <<<"$out" | grep -v '^git ' || true; }

case "$(line clean-wt)" in *MERGED*) pass "clean worktree -> MERGED" ;; *) bad "clean worktree not MERGED" ;; esac
case "$(line clean-wt)" in *ignored*) bad "clean worktree reports ignored files" ;; *) pass "clean worktree reports no ignored files" ;; esac

nested=$(line nested-wt)
case "$nested" in *MERGED*) pass "deeply nested repo is found" ;; *) bad "deeply nested repo is missing" ;; esac
case "$nested" in *ignored*.env*notes/*) pass "ignored files are named" ;; *) bad "ignored files not named: '$nested'" ;; esac
case "$nested" in *__pycache__*) bad "a cache is listed as an ignored file" ;; *) pass "caches are left out" ;; esac

if grep -q vendored-wt <<<"$out"; then bad "scan walked node_modules"; else pass "node_modules is not scanned"; fi

[ "$fail" -eq 0 ] || { printf '\n%s\n' "$out"; exit 1; }
echo "all worktree-audit tests passed"
