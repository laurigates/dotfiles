#!/usr/bin/env bash
# Turn ~/repos into a checkout of laurigates/repos-claude-config, the private
# repo that versions the portfolio's Claude config (.claude/, justfile,
# .routines/, <org>/CLAUDE.md) beside the project checkouts.
#
# ~/repos always exists before this runs (chezmoi renders private_repos/CLAUDE.md
# into it), so the repo cannot be cloned there; it is initialised in place,
# fetched and checked out instead. The repo's .gitignore ignores everything but
# its own config, so the project repos already under ~/repos stay untracked.
#
# Runs on every apply (run_after_, not run_once_) and does nothing once ~/repos
# has a checked-out HEAD, so a machine without access yet is retried on the next
# apply rather than recorded as done:
#
#   * no access: GitHub over HTTPS with git's credential helper. When the
#     probe fails and `gh auth status` succeeds, the script runs
#     `gh auth setup-git` (gh logged in does not mean git can use it) and
#     probes again. GIT_TERMINAL_PROMPT=0 fails at once instead of asking for a
#     password; still unreachable, it prints one line and exits 0.
#   * another repo already there: a ~/repos/.git whose origin is not this repo
#     (the same repo over SSH counts as this one) stops with exit 1 naming both
#     URLs, and nothing is changed.
#   * a file in the way: `git checkout` refuses to overwrite an untracked file,
#     the script exits 1 naming it, and ~/repos is left with an unborn HEAD that
#     the next apply resumes from once the file is moved.
#
# Next steps on the machine (profile, routines, checks) are `just bootstrap` in
# ~/repos; see "New workstation" in that repo's README.md.
#
# The cloud environment applies with --exclude=scripts, so this never runs there.
# Stays bash-3.2 portable for a new Mac.
set -euo pipefail

dir="${REPOS_CLAUDE_CONFIG_DIR:-$HOME/repos}"
url="${REPOS_CLAUDE_CONFIG_URL:-https://github.com/laurigates/repos-claude-config.git}"

note() { echo "repos-claude-config: $*"; }

if ! command -v git >/dev/null 2>&1; then
    note "git not installed; skipped"
    exit 0
fi

# owner/repo for a GitHub URL in any form (https, ssh, scp-like, with or
# without .git); any other URL as given, minus a trailing .git.
repo_id() {
    local u="${1%/}"
    u="${u%.git}"
    case "$u" in
        *github.com[:/]*) u="${u#*github.com[:/]}" ;;
    esac
    printf '%s\n' "$u"
}

# Never repoint someone else's repo: an origin that names another repo stops here.
if [ -d "$dir/.git" ] && current="$(git -C "$dir" remote get-url origin 2>/dev/null)" \
    && [ "$(repo_id "$current")" != "$(repo_id "$url")" ]; then
    note "$dir is already a git repo with origin $current, not $url; stopped without changing it"
    exit 1
fi

# Done already: ~/repos is its own repo (not a parent's) with a commit checked out.
if [ -d "$dir/.git" ] && git -C "$dir" rev-parse -q --verify HEAD >/dev/null 2>&1; then
    exit 0
fi

probe() { GIT_TERMINAL_PROMPT=0 git ls-remote --exit-code "$url" refs/heads/main >/dev/null 2>&1; }

if ! probe; then
    if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
        gh auth setup-git >/dev/null 2>&1 || true
    fi
    if ! probe; then
        note "cannot reach $url yet (run 'gh auth login'); the next chezmoi apply retries"
        exit 0
    fi
fi

mkdir -p "$dir"
if [ ! -d "$dir/.git" ]; then
    git -C "$dir" init -q -b main
fi
if git -C "$dir" remote get-url origin >/dev/null 2>&1; then
    git -C "$dir" remote set-url origin "$url"
else
    git -C "$dir" remote add origin "$url"
fi

# The probe passed, but the fetch can still fail (network drop); the unborn HEAD
# it leaves is what the next apply resumes from, so this retries like the probe.
if ! GIT_TERMINAL_PROMPT=0 git -C "$dir" fetch -q origin main; then
    note "fetching main from $url failed; the next chezmoi apply retries"
    exit 0
fi

if ! git -C "$dir" checkout -q -B main --track origin/main; then
    note "checkout stopped: move the files listed above out of $dir, then run chezmoi apply again"
    exit 1
fi

note "$dir is now a checkout of $url; next: cd $dir && just bootstrap"
