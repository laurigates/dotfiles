# Git branch hygiene — recipes for auditing and pruning local branches.
#
# Imported by BOTH the dotfiles repo justfile and the global
# ~/.config/just/justfile, so `just branch-audit` (in-repo) and
# `just -g branch-audit` (from ANY repo) resolve the same recipe.
#
# chezmoi applies this to ~/.config/just/git.just. Edit here, then `chezmoi apply`.

# Classify local branches as MERGED, ONREMOTE or REVIEW. Read-only.
#
# Compares against origin/<default> as last fetched (local <default> when there
# is no remote). A MERGED verdict needs one of, cheapest first:
#   1. merge-tree no-op, or `git cherry` with no '+': every commit has a
#      patch-equivalent upstream (survives rebase-merge and cherry-pick).
#   2. a MERGED pull request whose head is the branch TIP, or has the tip among
#      its commits. Matched by the local name, then by the upstream's name (a
#      branch pushed as `git push origin fix-9:feat/nine`), then by asking
#      GitHub which merged PR contains the tip commit (`commits/{sha}/pulls`,
#      which finds fetched `pr-NN` heads and renamed branches).
# A merged PR whose head is BEHIND the tip is REVIEW: the commits after the PR
# head did not ride the merge. Before 2026-11 any merged PR for the head name
# counted, and `git branch -D` on that verdict would have lost those commits.
#
# ONREMOTE: not merged, but the tip is contained in a remote-tracking ref, so
# deleting the local branch loses nothing. The work may still be unmerged on
# the remote; the ref is named in REASON.
# REVIEW: none of the above — genuine local-only work or scratch.
#
# Columns: BRANCH VERDICT TIP PR REASON. TIP is the full SHA, so a deleted
# branch can be restored with `git branch <name> <sha>`. PR is `#N:STATE` or —.
# Prints a copy-paste `git branch -D ...` for the MERGED set only.
#
# History: the PR and cherry signals were added 2026-08-04 after merge-tree
# alone misclassified 174 of 191 REVIEW rows on laurigates/claude-plugins; the
# PR window is uncapped because a capped one reads old merged PRs as absent.
[group: "git"]
branch-audit:
    #!/usr/bin/env bash
    set -euo pipefail

    # Base: origin/<default> if known, else origin/main|master, else local main|master.
    base=$(git symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null || true)
    for c in origin/main origin/master main master; do
      [ -n "$base" ] && break
      git rev-parse --verify --quiet "$c" >/dev/null && base=$c
    done
    [ -n "$base" ] || { echo "error: no origin/HEAD, main or master" >&2; exit 128; }
    base_tree=$(git rev-parse "$base^{tree}")
    defb=${base#origin/}
    protected="^(${defb}|main|master|develop|staging|production)$"

    # PR head -> number, state, head SHA, once (best effort; empty without gh).
    # No small --limit: a capped window silently reads old merged PRs as absent.
    prs=$(mktemp); trap 'rm -f "$prs"' EXIT
    gh pr list --state all --limit 10000 --json number,headRefName,state,headRefOid \
      --jq '.[] | [.headRefName, "#"+(.number|tostring), .state, .headRefOid] | @tsv' >"$prs" 2>/dev/null || true
    nwo=$(gh repo view --json nameWithOwner --jq .nameWithOwner 2>/dev/null || true)

    # True when $1 (tip) is the head of PR $2 (#N), an ancestor of its head, or one of its commits.
    tip_in_pr() {
      local tip=$1 num=${2#\#} head=$3
      [ "$tip" = "$head" ] && return 0
      git merge-base --is-ancestor "$tip" "$head" 2>/dev/null && return 0
      [ -n "$nwo" ] && gh api "repos/$nwo/pulls/$num/commits" --paginate --jq '.[].sha' 2>/dev/null | grep -qx "$tip"
    }

    merged=()
    row() { printf '%-44s %-9s %-40s %-14s %s\n' "$1" "$2" "$3" "$4" "$5"; }
    row BRANCH VERDICT TIP PR REASON
    printf '%.0s-' {1..120}; echo
    while IFS=$'\t' read -r b tip up; do
      [[ "$b" =~ $protected ]] && continue
      up=${up#origin/}

      # 1. git-side proof: merge-tree no-op, or no '+' from git cherry.
      mt=$(git merge-tree --write-tree "$base" "$tip" 2>/dev/null) && rc=0 || rc=$?
      if [ "$rc" -eq 0 ] && [ "$mt" = "$base_tree" ]; then
        row "$b" MERGED "$tip" — "contained in $base"; merged+=("$b"); continue
      fi
      crc=0; cout=$(git cherry "$base" "$tip" 2>/dev/null) || crc=$?
      if [ "$crc" -eq 0 ] && ! grep -q '^+' <<<"$cout"; then
        row "$b" MERGED "$tip" — "patch-equivalent in $base"; merged+=("$b"); continue
      fi

      # 2. merged PR by local name, then upstream name; the tip must be inside it.
      pr="—"; behind=""; verdict=""
      for name in "$b" ${up:+"$up"}; do
        while IFS=$'\t' read -r _ num state head; do
          [ -n "$num" ] || continue
          [ "$pr" = "—" ] && pr="$num:$state"
          [ "$state" = MERGED ] || continue
          pr="$num:MERGED"
          if tip_in_pr "$tip" "$num" "$head"; then verdict="PR $num merged at tip"; break 2; fi
          behind="tip is past the head of merged PR $num"
        done < <(awk -F'\t' -v n="$name" '$1==n' "$prs")
      done

      # 3. which merged PR contains the tip commit itself (renamed / fetched heads).
      if [ -z "$verdict" ] && [ -z "$behind" ] && [ -n "$nwo" ]; then
        via=$(gh api "repos/$nwo/commits/$tip/pulls" --jq '[.[] | select(.merged_at != null) | .number][0] // empty' 2>/dev/null) || via=""
        [[ "$via" =~ ^[0-9]+$ ]] && { pr="#$via:MERGED"; verdict="tip is a commit of merged PR #$via"; }
      fi
      if [ -n "$verdict" ]; then row "$b" MERGED "$tip" "$pr" "$verdict"; merged+=("$b"); continue; fi

      # 4. not merged: is the tip safe on a remote-tracking ref?
      rref=$(git for-each-ref --contains "$tip" --format='%(refname:short)' refs/remotes 2>/dev/null \
        | grep -vxF -e "$base" | grep -v '/HEAD$' | head -1 || true)
      n=$(grep -c '^+' <<<"$cout" || true)
      if [ -n "$rref" ]; then
        row "$b" ONREMOTE "$tip" "$pr" "tip on $rref, $n commit(s) not in $base${behind:+; $behind}"; continue
      fi
      row "$b" REVIEW "$tip" "$pr" "${behind:-no merged PR}, $n commit(s) not in $base"
    done < <(git for-each-ref --format='%(refname:short)%09%(objectname)%09%(upstream:short)' refs/heads/)

    if [ ${#merged[@]} -gt 0 ]; then
      echo
      echo "# ${#merged[@]} branch(es) safe to delete:"
      echo "git branch -D ${merged[*]}"
    fi

# Classify linked worktrees as MERGED / REVIEW / DIRTY / IN-USE / PRUNE. Read-only.
#
# With no argument, audits the current repo. With a directory, audits every
# repo found up to three levels below it (`just -g worktree-audit ~/repos`).
# Repos are discovered by their `.git` DIRECTORY and worktrees read from
# `git worktree list`, so a worktree is found wherever it was created.
#
# LOC is `stray` for a worktree outside `<repo>/.claude/worktrees/` — the
# sibling-dir `git worktree add ../<name>` pattern that littered ~/repos with
# 41 of them by 2026-10.
#
# VERDICT, first match wins:
#   PRUNE  — the directory is gone; only the metadata is left.
#   IN-USE — a running process has its cwd inside it (lsof).
#   DIRTY  — uncommitted or untracked files; removing them needs --force.
#   MERGED — the branch-audit signals: a MERGED PR whose head (or one of its
#            commits) is the worktree HEAD, else `git cherry` with no '+',
#            else a merge-tree no-op. A merged PR with commits past its head is
#            REVIEW: those commits did not ride the merge. A detached HEAD
#            (workflow/agent worktrees) is matched by commit via
#            `repos/{nwo}/commits/{sha}/pulls`, which finds the PR whatever its
#            branch was called.
#   REVIEW — none of the above.
# Compares against origin/<default> as last fetched; fetch first for a fresh read.
# Prints copy-paste `git worktree remove` commands for MERGED rows only.
#
# Audit linked worktrees (stray + merged); prints removal commands, read-only.
[group: "git"]
worktree-audit root="":
    #!/usr/bin/env bash
    set -euo pipefail

    if [ -n "{{root}}" ]; then
      mapfile -t repos < <(find "{{root}}" -mindepth 1 -maxdepth 6 \
        \( -name node_modules -o -name .venv -o -name target \) -prune \
        -o -type d -name .git -prune -print 2>/dev/null \
        | sed 's#/\.git$##' | sort)
    else
      repos=("$(dirname "$(git rev-parse --path-format=absolute --git-common-dir)")")
    fi

    # cwds of every running process, for the IN-USE check.
    cwds=$(lsof -a -d cwd -Fn 2>/dev/null | sed -n 's/^n//p' | sort -u || true)

    removes=(); prunes=()
    printf '%-58s %-5s %-8s %-10s %s\n' WORKTREE LOC VERDICT PR DETAIL
    printf '%.0s-' {1..110}; echo
    for repo in "${repos[@]}"; do
      wts=$(git -C "$repo" worktree list --porcelain 2>/dev/null | sed -n 's/^worktree //p' | tail -n +2)
      [ -z "$wts" ] && continue

      base=$(git -C "$repo" symbolic-ref --quiet --short refs/remotes/origin/HEAD 2>/dev/null || true)
      [ -z "$base" ] && base=$(git -C "$repo" rev-parse --verify --quiet origin/main >/dev/null && echo origin/main || echo origin/master)
      base_tree=$(git -C "$repo" rev-parse "$base^{tree}" 2>/dev/null || true)

      # Same no-small-limit reasoning as branch-audit: a capped window reads as "no PR".
      prs=$(cd "$repo" && gh pr list --state all --limit 10000 --json number,headRefName,state,headRefOid \
        --jq '.[] | [.headRefName, (.number|tostring), .state, .headRefOid] | @tsv' 2>/dev/null || true)
      nwo=$(cd "$repo" && gh repo view --json nameWithOwner --jq .nameWithOwner 2>/dev/null || true)

      while IFS= read -r wt; do
        name=${wt#"$HOME"/}
        case "$wt" in "$repo"/.claude/worktrees/*) loc=ok ;; *) loc=stray ;; esac
        row() { printf '%-58s %-5s %-8s %-10s %s\n' "$name" "$loc" "$1" "$2" "$3"; }

        if [ ! -d "$wt" ]; then
          row PRUNE — "directory missing"; prunes+=("$repo"); continue
        fi
        if printf '%s\n' "$cwds" | awk -v p="$wt" '$0==p || index($0, p"/")==1 {f=1} END {exit !f}'; then
          row IN-USE — "a process has its cwd here"; continue
        fi

        head=$(git -C "$wt" rev-parse HEAD)
        br=$(git -C "$wt" symbolic-ref --quiet --short HEAD || echo "")
        detail_br=${br:-detached@${head:0:8}}
        dirty=$(git -C "$wt" status --porcelain | wc -l | tr -d ' ')
        if [ "$dirty" -gt 0 ]; then
          row DIRTY — "$detail_br, $dirty uncommitted/untracked path(s)"; continue
        fi

        pr="—"; verdict=""; why=""; state=""
        if [ -n "$br" ]; then
          line=$(printf '%s\n' "$prs" | awk -F'\t' -v b="$br" '$1==b && $3=="MERGED" && !l {l=$0} END {print l}')
          [ -z "$line" ] && line=$(printf '%s\n' "$prs" | awk -F'\t' -v b="$br" '$1==b && !l {l=$0} END {print l}')
          if [ -n "$line" ]; then
            IFS=$'\t' read -r _ num state prhead <<<"$line"
            pr="#$num"
            if [ "$state" = MERGED ]; then
              if [ "$head" = "$prhead" ] || git -C "$wt" merge-base --is-ancestor "$head" "$prhead" 2>/dev/null \
                 || { [ -n "$nwo" ] && gh api "repos/$nwo/pulls/$num/commits" --paginate --jq '.[].sha' 2>/dev/null | grep -cx "$head" >/dev/null; }; then
                verdict=MERGED; why="$br, PR merged at this HEAD"
              fi
            else
              pr="#$num:$state"
            fi
          fi
        fi

        # A detached or renamed HEAD has no head-ref PR; ask GitHub which PRs
        # contain the commit itself. Errors (commit never pushed) stay REVIEW.
        if [ -z "$verdict" ] && [ -n "$nwo" ]; then
          # On an HTTP error gh still prints the error body to stdout, so a
          # failed call must clear $via and only a bare PR number counts.
          via=$(gh api "repos/$nwo/commits/$head/pulls" --jq '[.[] | select(.merged_at != null) | .number][0] // empty' 2>/dev/null) || via=""
          [[ "$via" =~ ^[0-9]+$ ]] && { verdict=MERGED; pr="#$via"; why="$detail_br, HEAD is a commit of merged PR #$via"; }
        fi

        if [ -z "$verdict" ]; then
          crc=0; cout=$(git -C "$wt" cherry "$base" HEAD 2>/dev/null) || crc=$?
          if [ "$crc" -eq 0 ] && ! printf '%s\n' "$cout" | grep -c '^+' >/dev/null; then
            verdict=MERGED; why="$detail_br, patch-equivalent in $base"
          else
            mt=$(git -C "$wt" merge-tree --write-tree "$base" HEAD 2>/dev/null) && rc=0 || rc=$?
            if [ "$rc" -eq 0 ] && [ "$mt" = "$base_tree" ]; then
              verdict=MERGED; why="$detail_br, contained in $base"
            else
              n=$(printf '%s\n' "$cout" | grep -c '^+' || true)
              verdict=REVIEW; why="$detail_br, $n commit(s) not in $base"
              [ "${state:-}" = MERGED ] && why="$why (past the merged PR head)"
            fi
          fi
        fi

        # `worktree remove` deletes ignored files without asking, so name them.
        # Regenerable caches and dependency trees are left out.
        ignored=$(git -C "$wt" status --porcelain --ignored | sed -n 's/^!! //p' \
          | grep -vE '(^|/)(__pycache__|\.[a-z]+_cache|node_modules|\.venv|target)/$' || true)
        [ -n "$ignored" ] && why="$why; ignored: $(printf '%s' "$ignored" | paste -sd' ' -)"

        row "$verdict" "$pr" "$why"
        [ "$verdict" = MERGED ] && removes+=("git -C '$repo' worktree remove '$wt'")
      done <<<"$wts"
    done

    if [ ${#removes[@]} -gt 0 ]; then
      echo; echo "# ${#removes[@]} merged worktree(s) to remove (branches are kept; files listed as ignored are deleted):"
      printf '%s\n' "${removes[@]}"
    fi
    if [ ${#prunes[@]} -gt 0 ]; then
      echo; echo "# stale worktree metadata:"
      printf '%s\n' "${prunes[@]}" | sort -u | sed "s#^#git -C '#; s#\$#' worktree prune#"
    fi

# List your own open PRs blocked on YOU — changes requested or CI failing. Read-only.
#
# Two independent GitHub searches, unioned by URL:
#   1. --review=changes_requested — a reviewer asked for changes.
#   2. --checks=failure           — the PR's checks are failing.
# A PR matching both shows both reasons. Empty result prints a clean line
# and still exits 0 (safe in pipelines / autonomous sweeps).
[group: "git"]
pr-todo:
    #!/usr/bin/env bash
    set -euo pipefail

    changes=$(gh search prs --author=@me --state=open --review=changes_requested \
      --json repository,number,title,url \
      --jq '.[] | [.url, .repository.nameWithOwner, "#"+(.number|tostring), "changes-requested", .title] | @tsv' 2>/dev/null || true)
    failing=$(gh search prs --author=@me --state=open --checks=failure \
      --json repository,number,title,url \
      --jq '.[] | [.url, .repository.nameWithOwner, "#"+(.number|tostring), "ci-failing", .title] | @tsv' 2>/dev/null || true)

    # Union by URL; a PR in both searches gets both reasons joined with "+".
    rows=$(printf '%s\n%s\n' "$changes" "$failing" | grep -v '^$' | awk -F'\t' '
      { url=$1; repo[$1]=$2; num[$1]=$3; title[$1]=$5;
        reason[$1] = ($1 in reason) ? reason[$1]"+"$4 : $4 }
      END { for (u in repo) printf "%s\t%s\t%s\t%s\t%s\n", repo[u], num[u], reason[u], title[u], u }
    ' | sort)

    if [ -z "$rows" ]; then
      echo "Nothing blocked on you — no open PRs with changes requested or failing CI."
      exit 0
    fi

    printf '%-40s %-7s %-24s %s\n' REPO PR REASON TITLE
    printf '%.0s-' {1..100}; echo
    printf '%s\n' "$rows" | while IFS=$'\t' read -r repo num reason title url; do
      printf '%-40s %-7s %-24s %s\n' "$repo" "$num" "$reason" "$title"
    done

# Classify open Renovate and config-sync PRs into SAFE vs HOLD buckets and print merge lines. Read-only.
#
# Every PR is fetched with `gh pr view` (the search index lags, so search is only
# used to enumerate). SAFE means all of: mergeable and not BLOCKED, no failing or
# pending checks, `renovate/stability-days` passed, at least one real CI check
# passed, the title does not match `platform`, and every row of the Renovate
# update table is patch/minor/digest/pin/lockfile. A minor bump on a 0.x version
# counts as major (semver), and language runtime bumps (`python to 3.15`, ...) are
# held however small. "Configure Renovate" onboarding PRs are SAFE with no checks:
# no build reads renovate.json.
#
# `platform` is a case-insensitive regex searched in the PR title. A match is
# HOLD-platform whatever the bump size: these are cluster-wide components that a
# GitOps controller deploys on merge, so they get no merge line and need a read
# of the release notes (#532). The default lists common public chart names; pass
# your own to add components, or '' to switch the bucket off.
#
# A real CI check is any check other than `renovate/stability-days` and PR-title
# checks (a `conventional-commits` workflow, a `Fix PR title` job, ...). A PR
# whose only passing checks are of those kinds is HOLD-nochecks (#532). A failing
# or pending PR-title check still holds the PR as HOLD-failing or HOLD-pending.
#
# PRs by `sync_authors` (the bot that reconciles Claude Code config) have no
# update table, so the bump-size, runtime and platform tests do not apply. They
# are SAFE when nothing is red or running and a real CI check passed.
#
# PRs in archived repos are left out of the search (`--archived=false`): an
# archived repo is read-only, so its PRs can be neither merged nor closed, and
# counting them inflated every bucket (#538). `renovate-risk` lists them
# separately under archived/.
#
# The update table's columns differ between Renovate configs, so it is parsed by
# header (`Update`, `Change`), never by position.
#
# SAFE output is a list of literal `gh pr merge` lines; nothing is merged. The
# external-PR merge guard refuses `$var` selectors, so run them as written. Each
# SAFE PR is listed with the names of its passing real checks. SAFE is mechanical:
# the recipe cannot see what a check covers, and a platform component whose title
# `platform` does not match still lands here.
[group: "git"]
renovate-triage owners="ForumViriumHelsinki laurigates" authors="app/fvh-renovate-bot app/laurigates-renovate" jobs="8" platform='\b(argo-?cd|argo-rollouts|argo-workflows|cert-manager|external-dns|external-secrets|ingress-nginx|envoy-gateway|traefik|istio|cilium|relay-proxy)\b' sync_authors="app/laurigates-claude-config-sync":
    #!/usr/bin/env -S python3 -I
    import collections, json, re, subprocess, sys
    from concurrent.futures import ThreadPoolExecutor

    OWNERS = "{{owners}}".split()
    SYNC_AUTHORS = "{{sync_authors}}".split()
    AUTHORS = "{{authors}}".split() + SYNC_AUTHORS
    BAD = {"FAILURE", "ERROR", "TIMED_OUT", "CANCELLED", "ACTION_REQUIRED", "STARTUP_FAILURE"}
    WAIT = {"PENDING", "IN_PROGRESS", "QUEUED", "EXPECTED", ""}
    RUNTIME = re.compile(r"update (dependency )?(python|node|nodejs|golang|go|ruby|java)( docker tag)? to", re.I)
    PLATFORM = r"""{{platform}}"""
    PLATFORM = re.compile(PLATFORM, re.I) if PLATFORM else None
    # Checks that pass or fail on the PR title alone, matched on check or workflow name.
    TITLE_CHECK = re.compile(r"conventional[-_ ]?commits?|pr[-_ ]title|semantic[-_ ]pull[-_ ]request", re.I)
    FIELDS = "number,title,author,isDraft,mergeStateStatus,mergeable,body,statusCheckRollup"

    def gh(*args):
        return json.loads(subprocess.run(["gh", *args], check=True, capture_output=True, text=True).stdout)

    def is_sync(d):
        return (d.get("author") or {}).get("login") in SYNC_AUTHORS

    def change_type(change):
        sides = re.split(r"→|->", change)
        if len(sides) < 2:
            return "unknown"
        a, b = (re.findall(r"(\d+)(?:\.(\d+))?", s) for s in sides[:2])
        if not a or not b:
            return "digest" if re.search(r"\b[0-9a-f]{7,}\b", change) else "unknown"
        (amaj, amin), (bmaj, bmin) = a[0], b[0]
        if amaj != bmaj or (amaj == "0" and (amin or "0") != (bmin or "0")):
            return "major"
        return "minor" if (amin or "0") != (bmin or "0") else "patch"

    def update_types(body):
        lines = (body or "").splitlines()
        cells = lambda l: [c.strip() for c in l.strip().strip("|").split("|")]
        for i, line in enumerate(lines[:-1]):
            if line.startswith("|") and re.fullmatch(r"\|[\s\-:|]+\|", lines[i + 1].strip()):
                hdr = [h.lower() for h in cells(line)]
                ui = hdr.index("update") if "update" in hdr else None
                ci = hdr.index("change") if "change" in hdr else None
                types = []
                for row in lines[i + 2:]:
                    if not row.startswith("|"):
                        break
                    c = cells(row)
                    t = change_type(c[ci]) if ci is not None and ci < len(c) else "unknown"
                    declared = c[ui].lower() if ui is not None and ui < len(c) else ""
                    # Computed 0.x "major" wins over a declared "minor"; a declared
                    # value fills in when the Change cell cannot be parsed.
                    if declared == "major" or (t == "unknown" and declared):
                        t = declared
                    types.append(t)
                return types
        return []

    def all_checks(d):
        return [(c.get("name") or c.get("context") or "", c.get("workflowName") or "",
                 (c.get("conclusion") or c.get("state") or "").upper())
                for c in d["statusCheckRollup"] or []]

    def real_checks(d):
        return [(n, s) for n, w, s in all_checks(d)
                if n != "renovate/stability-days" and not TITLE_CHECK.search(n) and not TITLE_CHECK.search(w)]

    def verdict(d):
        title = d["title"]
        types = set(update_types(d["body"]))
        real = real_checks(d)
        stability = [s for n, _, s in all_checks(d) if n == "renovate/stability-days"]
        # A PR-title check is not CI, but a failing or running one still holds the PR.
        gating = [s for n, _, s in all_checks(d) if n != "renovate/stability-days"]
        if d["isDraft"]: return "HOLD-draft"
        if d["mergeable"] == "CONFLICTING" or d["mergeStateStatus"] == "DIRTY": return "HOLD-conflict"
        if d["mergeStateStatus"] == "BLOCKED": return "HOLD-blocked"
        if any(s in BAD for s in gating): return "HOLD-failing"
        if any(s in WAIT for s in gating): return "HOLD-pending"
        if stability and stability[0] != "SUCCESS": return "HOLD-stability"
        if is_sync(d):
            return "SAFE" if any(s == "SUCCESS" for _, s in real) else "HOLD-nochecks"
        if PLATFORM and PLATFORM.search(title): return "HOLD-platform"
        if not types and re.search(r"configure renovate", title, re.I): return "SAFE"
        if RUNTIME.search(title): return "HOLD-runtime"
        if not types or types & {"major", "unknown"}: return "HOLD-major"
        if not any(s == "SUCCESS" for _, s in real): return "HOLD-nochecks"
        return "SAFE"

    prs = sorted({(p["repository"]["nameWithOwner"], p["number"])
                  for o in OWNERS for a in AUTHORS
                  for p in gh("search", "prs", "--owner", o, "--author", a, "--state", "open",
                              "--archived=false", "--limit", "1000", "--json", "repository,number")})
    if not prs:
        print("No open Renovate or config-sync PRs for", " ".join(AUTHORS), "under", " ".join(OWNERS))
        sys.exit(0)

    def fetch(pr):
        repo, n = pr
        try:
            return repo, gh("pr", "view", str(n), "-R", repo, "--json", FIELDS)
        except subprocess.CalledProcessError as e:
            print(f"warn: {repo}#{n}: {e.stderr.strip()}", file=sys.stderr)
            return repo, None

    with ThreadPoolExecutor(max_workers=int("{{jobs}}")) as pool:
        rows = [(repo, d, verdict(d)) for repo, d in pool.map(fetch, prs) if d]

    counts = collections.Counter(v for _, _, v in rows)
    print(f"{len(rows)} open Renovate and config-sync PRs across {len({r for r, _, _ in rows})} repos\n")
    for v, n in counts.most_common():
        print(f"{n:5}  {v}")
    for v in [v for v, _ in counts.most_common() if v != "SAFE"]:
        per_repo = collections.Counter(r for r, _, vv in rows if vv == v)
        print(f"\n== {v}: " + ", ".join(f"{r}({n})" for r, n in per_repo.most_common()))
    safe = [(r, d) for r, d, v in rows if v == "SAFE"]
    if safe:
        print("\n== SAFE (review titles, then run each line as written)")
        print("#   SAFE is mechanical. [passed: ...] names the real checks that passed; the recipe")
        print("#   cannot see what they cover. Platform charts are in HOLD-platform when the title")
        print("#   matches the `platform` regex; one it does not match is listed here.")
        for r, d in safe:
            passed = sorted({n for n, s in real_checks(d) if s == "SUCCESS"})
            print(f"#   {r}#{d['number']}  {d['title']}  [passed: {', '.join(passed) or 'none'}]")
        for r, d in safe:
            print(f"gh pr merge {d['number']} -R {r} --squash --delete-branch")
        print("\n# Sibling PRs that touch one lockfile can conflict after the first merges;")
        print("# confirm with `gh pr view <n> -R <repo> --json state`, not search (index lags).")

# Write one dossier per open Renovate PR whose title matches `pattern` (default:
# security advisories) into `out`, for extraction agents to read. Read-only.
#
# A dossier is one markdown file: whether the repo is archived or private, the last
# commit on its default branch, merge state, changed files, every check with its
# conclusion, and the Renovate PR body (update table, release notes, advisories).
# GitHub truncates long bodies; the dossier keeps the truncation marker, so a
# reader can say what it did not see. PRs in archived repos go to `out`/archived/:
# they cannot be merged, so there is no risk to assess.
#
# This only gathers. Judge risk after extraction: a PR whose only checks are
# conventional-commit title checks is untested however green it looks, and a red
# check may already be red on main.
[group: "git"]
renovate-risk out="tmp/renovate-risk" pattern="(?i)security|vulnerab|cve" owners="ForumViriumHelsinki laurigates" authors="app/fvh-renovate-bot app/laurigates-renovate" jobs="6":
    #!/usr/bin/env -S python3 -I
    import json, pathlib, re, subprocess
    from concurrent.futures import ThreadPoolExecutor

    OUT = pathlib.Path("{{out}}")
    PATTERN = re.compile(r"""{{pattern}}""")
    OWNERS = "{{owners}}".split()
    AUTHORS = "{{authors}}".split()

    def gh(*args):
        r = subprocess.run(["gh", *args], capture_output=True, text=True, check=False)
        if r.returncode != 0:
            raise SystemExit(f"gh {' '.join(args)} failed: {r.stderr.strip()}")
        return json.loads(r.stdout or "null")

    targets = sorted({
        (p["repository"]["nameWithOwner"], p["number"])
        for o in OWNERS for a in AUTHORS
        for p in gh("search", "prs", "--owner", o, "--author", a, "--state", "open",
                    "--limit", "1000", "--json", "repository,number,title")
        if PATTERN.search(p["title"])
    })

    repo_cache = {}
    def repo_meta(repo):
        if repo not in repo_cache:
            meta = gh("repo", "view", repo, "--json", "isArchived,isPrivate,defaultBranchRef")
            branch = (meta.get("defaultBranchRef") or {}).get("name") or "main"
            commit = gh("api", f"repos/{repo}/commits/{branch}")
            repo_cache[repo] = (meta["isArchived"], meta["isPrivate"], commit["commit"]["committer"]["date"][:10])
        return repo_cache[repo]

    def build(target):
        repo, num = target
        archived, private, last = repo_meta(repo)
        pr = gh("pr", "view", str(num), "-R", repo, "--json",
                "title,body,mergeStateStatus,mergeable,isDraft,files,statusCheckRollup,createdAt")
        checks = " ".join(f"{c.get('name') or c.get('context')}={c.get('conclusion') or c.get('state')}"
                          for c in pr.get("statusCheckRollup") or []) or "NONE"
        doc = "\n".join([
            f"# {repo}#{num}: {pr['title']}",
            f"- archived: {archived}  private: {private}",
            f"- last commit on default branch: {last}",
            f"- mergeStateStatus: {pr['mergeStateStatus']}  mergeable: {pr['mergeable']}  draft: {pr['isDraft']}",
            f"- created: {pr['createdAt']}",
            f"- files: {', '.join(f['path'] for f in pr.get('files') or [])}",
            f"- checks: {checks}",
            "",
            "## PR body (Renovate)",
            pr.get("body") or "",
        ])
        dest = OUT / "archived" if archived else OUT
        dest.mkdir(parents=True, exist_ok=True)
        (dest / f"{repo.split('/')[1]}-{num}.md").write_text(doc)
        return archived

    with ThreadPoolExecutor({{jobs}}) as ex:
        archived = list(ex.map(build, targets))
    print(f"MATCHED={len(targets)}")
    print(f"LIVE={archived.count(False)}")
    print(f"ARCHIVED={archived.count(True)}")
    print(f"OUT={OUT.resolve()}")

# Roll the merge-method caller workflow out to your active repos. Dry run unless
# the third argument is `true`. just passes recipe arguments by position, so
# `apply=true` lands in `owner`; write `just -g merge-method-rollout laurigates 90 true`.
#
# Targets every non-archived, non-fork repo of `owner` with at least one PR merged
# in the last `days` days that lacks .github/workflows/merge-method.yml. With
# apply `true` it commits the caller to a `ci/merge-method` branch through the
# contents API (no clone) and opens a PR; a repo that already has that branch is
# skipped, so re-running resumes. Repo settings are NOT touched: rebase/squash
# allowed, merge commits off and the merge:* labels are all laurigates/gitops
# (OpenTofu) state, and a PATCH here would drift from it.
[group: "git"]
merge-method-rollout owner="laurigates" days="90" apply="false":
    #!/usr/bin/env -S python3 -I
    import base64, datetime, json, subprocess, sys
    from concurrent.futures import ThreadPoolExecutor

    OWNER, DAYS, APPLY = "{{owner}}", int("{{days}}"), "{{apply}}" == "true"
    if "{{apply}}" not in ("true", "false"):
        sys.exit("apply must be true or false, got '{{apply}}'")
    PATH, BRANCH = ".github/workflows/merge-method.yml", "ci/merge-method"
    # << >> stand for GitHub's expression braces, which just would interpolate.
    CALLER = """name: Merge Method

    # Posts the advisory `merge-method` check ("→ Rebase and merge (…)" /
    # "→ Squash and merge (…)") and the matching merge:rebase / merge:squash label.
    # Never required: see laurigates/.github reusable-merge-method.yml. A human-
    # applied merge:* label overrides; labeled/unlabeled re-run the check for it.

    on:
      pull_request:
        types: [opened, synchronize, reopened, edited, labeled, unlabeled]

    concurrency:
      group: $<< github.workflow >>-$<< github.ref >>
      cancel-in-progress: true

    permissions:
      checks: write
      pull-requests: write
      contents: read

    jobs:
      merge-method:
        uses: laurigates/.github/.github/workflows/reusable-merge-method.yml@main
    """.replace("<<", "{" * 2).replace(">>", "}" * 2)

    def gh(*args, ok404=False):
        r = subprocess.run(["gh", *args], capture_output=True, text=True)
        if r.returncode:
            if ok404 and "404" in r.stderr:
                return None
            sys.exit(f"gh {' '.join(args[:3])}: {r.stderr.strip()[:200]}")
        return json.loads(r.stdout) if r.stdout.strip() else {}

    since = (datetime.date.today() - datetime.timedelta(days=DAYS)).isoformat()
    repos = gh("repo", "list", OWNER, "--limit", "500", "--no-archived", "--source",
               "--json", "nameWithOwner,defaultBranchRef")
    if not repos:
        sys.exit(f"no source repos for owner '{OWNER}' (arguments are positional: owner days apply)")

    def classify(r):
        nwo = r["nameWithOwner"]
        merged = gh("pr", "list", "-R", nwo, "--state", "merged", "--search", f"merged:>={since}",
                    "--limit", "1", "--json", "number")
        if not merged:
            return nwo, "idle", r
        if gh("api", f"repos/{nwo}/contents/{PATH}", ok404=True) is not None:
            return nwo, "has-caller", r
        if gh("api", f"repos/{nwo}/git/ref/heads/{BRANCH}", ok404=True) is not None:
            return nwo, "branch-exists", r
        return nwo, "target", r

    with ThreadPoolExecutor(max_workers=8) as pool:
        rows = sorted(pool.map(classify, repos))
    targets = [r for _, v, r in rows if v == "target"]
    print("=== MERGE METHOD ROLLOUT ===")
    print(f"OWNER={OWNER}\nSINCE={since}\nREPOS={len(rows)}\nMODE={'apply' if APPLY else 'dry-run'}")
    for v in ("target", "has-caller", "branch-exists", "idle"):
        names = [n for n, vv, _ in rows if vv == v]
        print(f"{v.upper().replace('-', '_')}={len(names)}" + (f"  {' '.join(names)}" if v != "idle" else ""))
    if not APPLY:
        print("STATUS=OK\n=== END MERGE METHOD ROLLOUT ===")
        print(f"# re-run as `just -g merge-method-rollout {OWNER} {DAYS} true` to open {len(targets)} PR(s)")
        sys.exit(0)

    body = ("Adds the merge-method caller: a non-required `merge-method` check run that names the merge "
            "button to press (rebase or squash), plus a matching `merge:rebase` / `merge:squash` label. "
            "The rule table is laurigates/claude-plugins `plugins/git-plugin/skills/github-pr-title/merge-strategies.md`; "
            "a human-applied `merge:*` label overrides it.")
    content = base64.b64encode(CALLER.encode()).decode()
    failed = 0
    for r in targets:
        nwo, base = r["nameWithOwner"], r["defaultBranchRef"]["name"]
        sha = gh("api", f"repos/{nwo}/git/ref/heads/{base}")["object"]["sha"]
        gh("api", "-X", "POST", f"repos/{nwo}/git/refs", "-f", f"ref=refs/heads/{BRANCH}", "-f", f"sha={sha}")
        gh("api", "-X", "PUT", f"repos/{nwo}/contents/{PATH}", "-f", "message=ci: post the merge-method check and label on every PR",
           "-f", f"content={content}", "-f", f"branch={BRANCH}")
        p = subprocess.run(["gh", "pr", "create", "-R", nwo, "--base", base, "--head", BRANCH,
                            "--title", "ci: post the merge-method check and label on every PR", "--body", body],
                           capture_output=True, text=True)
        print(f"PR {nwo}: {p.stdout.strip() or p.stderr.strip()[:200]}")
        failed += p.returncode != 0
    print(f"FAILED={failed}\nSTATUS={'ERROR' if failed else 'OK'}\n=== END MERGE METHOD ROLLOUT ===")
    sys.exit(1 if failed else 0)
