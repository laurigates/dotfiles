# Claude Plugins — canonical recipes (single source of truth).
#
# Imported by BOTH:
#   • the dotfiles repo justfile (so `just plugins-*` works in this repo), and
#   • the global ~/.config/just/justfile (so `just -g plugins-*` works from ANY directory).
#
# chezmoi applies this file to ~/.config/just/plugins.just; the global
# justfile (~/.config/just/justfile) imports it as a sibling. Edit here, then
# `chezmoi apply`.

# Claude model for headless `claude -p` recipes (single source of truth,
# referenced as {{claude_model}} in plugins-setup-repo / plugins-check-repo).
# Defined HERE — not in an importing justfile — because this file is imported
# by BOTH the dotfiles repo justfile and the global justfile; a definition in
# only one importer leaves {{claude_model}} undefined in the other, breaking
# every `just` invocation there (and silently downgrading the grouped `_just`
# completer to flat). Bump the version here to update everywhere.
claude_model := "claude-opus-5"

marketplace := "laurigates-claude-plugins"
marketplace_url := "https://raw.githubusercontent.com/laurigates/claude-plugins/refs/heads/main/.claude-plugin/marketplace.json"

# Fetch plugin names from marketplace
[private]
plugin-names:
    @curl -s "{{marketplace_url}}" | jq -r '.plugins[].name'

# List installed plugins and their status
[group: "plugins"]
plugins-list:
    @echo "{{BLUE}}Installed Claude plugins:{{NORMAL}}"
    @CLAUDECODE= claude plugin list

# List installed plugins as JSON
[group: "plugins"]
plugins-json:
    @CLAUDECODE= claude plugin list --json

# Install all plugins from marketplace (ALWAYS at user scope — see below)
[group: "plugins"]
[no-exit-message]
plugins-install:
    #!/usr/bin/env bash
    set -uo pipefail
    # Exits 1 when any install fails. The previous `| tail -1` loop printed
    # "Done" whatever happened, so an unreachable marketplace or a renamed
    # plugin passed silently - including from a cloud setup script.
    names="$(curl -fsS "{{marketplace_url}}" | jq -r '.plugins[].name')" || {
      echo "{{RED}}Could not fetch the {{marketplace}} plugin list.{{NORMAL}}"; exit 1; }
    echo "{{BLUE}}Installing all plugins from {{marketplace}} (scope: user)...{{NORMAL}}"
    failed=""
    for p in $names; do
      echo "  Installing $p..."
      if ! out="$(CLAUDECODE= claude plugin install "${p}@{{marketplace}}" --scope user 2>&1)"; then
        echo "{{RED}}    failed: $(tail -1 <<<"$out"){{NORMAL}}"
        failed="$failed $p"
      fi
    done
    if [ -n "$failed" ]; then
      echo "{{RED}}Failed to install:$failed{{NORMAL}}"
      exit 1
    fi
    echo "{{GREEN}}Done. Restart Claude Code to apply changes.{{NORMAL}}"

# Read-only; exits 1 on any gap. Script: dot_local/bin/executable_cloud-env.
# Checks chezmoi source, settings, marketplace, enabled plugins at user scope,
# and required commands.

# Check this machine/container against the dotfiles (fails loudly on any gap)
[group: "plugins"]
[no-exit-message]
cloud-env-check:
    @"$HOME/.local/bin/cloud-env" check

# Install what cloud-env-check would flag, then run it (the cloud setup script's step).
[group: "plugins"]
[no-exit-message]
cloud-env-bootstrap:
    @"$HOME/.local/bin/cloud-env" bootstrap

# On disk is not loaded: `check` covers the first, this the second. In a session,
# the config-loaded skill runs it with what the model sees in its context.

# Compare expected, on-disk and loaded Claude config for the current session
[group: "plugins"]
[no-exit-message]
[positional-arguments]
cloud-env-loaded *args:
    @"$HOME/.local/bin/cloud-env" loaded "$@"

# `--scope user` above is load-bearing, not cosmetic. A plugin installed at
# `project` scope is recorded in ~/.claude/plugins/installed_plugins.json with a
# `projectPath`, and its skills/commands/agents load ONLY when cwd is that
# project. Everywhere else the plugin is invisible — yet `enabledPlugins` in
# settings.json still says true and `claude plugin list` still prints
# "Status: ✔ enabled", because both report ENABLEMENT, not reachability. The
# only honest signal is the `scope` field of `claude plugin list --json`.
#
# Observed 2026-08-06: all 40 marketplace plugins were project-scoped to
# ~/repos/ForumViriumHelsinki/thelma (a `plugins-install` run from that cwd on
# 2026-03-08, before this flag existed). Consequence: `/configure-claude-plugins`
# resolved in NO repo, so `plugins-setup-repo` printed "Unknown command" and —
# because `claude -p` exits 0 on an unresolved slash command — reported success.
# `_claude-slash` below is the guard for that second half.

# Lists marketplace plugins that have NO user-scope install — i.e. are invisible
# outside the single project they were installed from. Distinct from
# `plugins-audit-scope`, which audits committed pins over a domain scope.
#
# Also flags the inverse hazard: a project- or local-scope install of a plugin
# that DOES have a user-scope install. Inside that projectPath the project copy
# loads instead of the user copy, and it lags behind it.
#
# These entries are not leftovers from a manual install. At session start Claude
# Code "Syncing installed_plugins.json with enabledPlugins from all settings.json
# files" adds a project-scope entry for every plugin the project's committed
# .claude/settings.json enables, at the version current at that moment; the user
# install then updates and the project entry does not. So pruning fixes today's
# lag and the next session in that repo re-creates the entries — this audit is
# the recurring check, the prune is the repair. A project entry at the SAME
# version as the user install loads identical code, so it is not flagged: a repo
# that commits enabledPlugins (so fresh clones elsewhere get the plugins) would
# otherwise fail the audit after every session. Observed 2026-09-13:
# 468 project-scope entries over 27 paths (11 of them deleted worktrees). In
# ForumViriumHelsinki/infrastructure a `--debug plugins` session loaded
# git-plugin 2.54.2 and github-actions-plugin 1.9.6 (8 skills) while user scope
# held 2.55.0 and 1.10.0 (10 skills) — and `claude plugin details` run from the
# same cwd reported 1.10.0, so it cannot detect this.

# Audit plugin INSTALL SCOPE (project-scoped-only plugins, and project installs shadowing user ones)
[group: "plugins"]
[no-exit-message]
plugins-install-audit:
    #!/usr/bin/env bash
    set -uo pipefail
    rc=0
    json="$(CLAUDECODE= claude plugin list --json)"
    bad="$(jq -r '[.[] | select(.id | endswith("@{{marketplace}}"))]
        | group_by(.id)
        | map(select(any(.[]; .scope == "user") | not) | .[0].id)
        | .[]' <<<"$json")"
    if [ -z "$bad" ]; then
      echo "{{GREEN}}All {{marketplace}} plugins are installed at user scope.{{NORMAL}}"
    else
      echo "{{YELLOW}}Project-scoped only (will NOT load outside their install dir):{{NORMAL}}"
      printf '  %s\n' $bad
      echo "{{BLUE}}Fix: just -g plugins-install{{NORMAL}}"
      rc=1
    fi
    shadow="$(jq -r '[.[] | select(.id | endswith("@{{marketplace}}"))]
        | group_by(.id)
        | map(select(any(.[]; .scope == "user"))
            | ([.[] | select(.scope == "user") | .version]) as $uv
            | {id: .[0].id, uv: $uv[0], n: ([.[] | select(.scope != "user" and (.version as $v | $uv | index($v) | not))] | length)}
            | select(.n > 0))
        | .[] | "\(.id)  (\(.n) project/local install(s) at a version other than user \(.uv))"' <<<"$json")"
    if [ -z "$shadow" ]; then
      echo "{{GREEN}}No project/local install shadows a user-scope install.{{NORMAL}}"
    else
      echo "{{YELLOW}}Shadowed inside their projectPath (the project copy loads instead of the user install):{{NORMAL}}"
      sed 's/^/  /' <<<"$shadow"
      echo "{{BLUE}}Inspect: just -g plugins-prune-project-installs    Fix: just -g plugins-prune-project-installs apply{{NORMAL}}"
      rc=1
    fi
    # Exit 1 on findings so scripts can gate on it; [no-exit-message] keeps just
    # from printing "error: recipe failed", which read as the audit itself breaking.
    [ "$rc" -eq 0 ] || echo "{{YELLOW}}Audit complete: install-scope issues found (fixes above).{{NORMAL}}"
    exit "$rc"

# Remove project/local installs that shadow a user-scope install (dry run unless mode=apply)
[group: "plugins"]
[no-exit-message]
plugins-prune-project-installs mode="dry-run":
    #!/usr/bin/env bash
    # Only entries whose plugin ALSO has a user-scope install are touched, so no
    # plugin loses its last install, and only those at a version other than the
    # user install's (a same-version copy loads identical code). Two paths per entry:
    #   - projectPath exists: `claude plugin uninstall --scope <scope>` from that
    #     dir. The CLI also rewrites the project's COMMITTED .claude/settings.json
    #     — it dropped the plugin's enabledPlugins key and reordered keys in
    #     laurigates/gh-board (2026-09-13) — so both settings files are
    #     snapshotted first and restored byte-for-byte afterwards.
    #   - projectPath is gone (a deleted worktree): there is no cwd to run the
    #     CLI from, so the entry is dropped from installed_plugins.json with jq.
    # The registry is backed up before the first change, and every removal is
    # verified by re-reading the registry rather than trusting the exit code.
    set -uo pipefail
    reg="$HOME/.claude/plugins/installed_plugins.json"
    mp="{{marketplace}}"
    case "{{mode}}" in dry-run|apply) : ;; *) echo "{{YELLOW}}mode must be dry-run or apply{{NORMAL}}" >&2; exit 2 ;; esac
    [ -f "$reg" ] || { echo "{{YELLOW}}No $reg{{NORMAL}}"; exit 1; }
    rows_of() {
      jq -r --arg m "$mp" '.plugins | to_entries[]
          | select(.key | endswith("@" + $m))
          | select(any(.value[]; .scope == "user"))
          | [.value[] | select(.scope == "user") | .version] as $uv
          | .key as $id | .value[] | select(.scope != "user")
          | select(.version as $v | $uv | index($v) | not)
          | [$id, .scope, .version, .projectPath] | @tsv' "$reg"
    }
    present() {
      jq -e --arg id "$1" --arg s "$2" --arg p "$3" \
        'any((.plugins[$id] // [])[]; .scope == $s and .projectPath == $p)' "$reg" >/dev/null
    }
    rows="$(rows_of)"
    if [ -z "$rows" ]; then echo "{{GREEN}}No project/local install shadows a user-scope install.{{NORMAL}}"; exit 0; fi
    echo "{{BLUE}}$(wc -l <<<"$rows" | tr -d ' ') shadowing install(s):{{NORMAL}}"
    while IFS=$'\t' read -r id scope version proj; do
      state="live"; [ -d "$proj" ] || state="GONE"
      printf '  %-4s %-50s %-7s %-8s %s\n' "$state" "$id" "$scope" "$version" "$proj"
    done <<<"$rows"
    if [ "{{mode}}" = "dry-run" ]; then
      echo "{{BLUE}}Dry run — nothing changed. Apply with: just -g plugins-prune-project-installs apply{{NORMAL}}"
      exit 0
    fi
    backup="$reg.bak-$(date +%Y%m%dT%H%M%S)"
    cp -p "$reg" "$backup" || { echo "{{RED}}Backup failed — aborting{{NORMAL}}" >&2; exit 1; }
    echo "{{BLUE}}Registry backup: $backup{{NORMAL}}"
    fail=0
    while IFS=$'\t' read -r id scope version proj; do
      if [ ! -d "$proj" ]; then
        tmp="$(mktemp)"
        if jq --arg id "$id" --arg s "$scope" --arg p "$proj" \
             '.plugins[$id] |= map(select((.scope == $s and .projectPath == $p) | not))' "$reg" >"$tmp"; then
          cat "$tmp" >"$reg"
        fi
        rm -f "$tmp"
      else
        snap="$(mktemp -d)"
        for f in settings.json settings.local.json; do
          [ -f "$proj/.claude/$f" ] && cp -p "$proj/.claude/$f" "$snap/$f"
        done
        (cd "$proj" && CLAUDECODE= claude plugin uninstall "$id" --scope "$scope" </dev/null >/dev/null 2>&1)
        for f in settings.json settings.local.json; do
          if [ -f "$snap/$f" ]; then cp -p "$snap/$f" "$proj/.claude/$f"; else rm -f "$proj/.claude/$f"; fi
        done
        rm -rf "$snap"
      fi
      if present "$id" "$scope" "$proj"; then
        echo "  {{RED}}STILL PRESENT{{NORMAL}} $id $scope $proj"; fail=1
      else
        echo "  removed $id $scope $proj"
      fi
    done <<<"$rows"
    left="$(rows_of | wc -l | tr -d ' ')"
    echo "{{BLUE}}Remaining shadowing installs: $left{{NORMAL}}"
    if [ "$fail" -eq 0 ] && [ "$left" -gt 0 ]; then
      # 2026-09-14: all 94 rows removed, 6 back with one shared installedAt from
      # mid-run — a `claude plugin list` run inside claude-plugins at that moment.
      echo "{{YELLOW}}Every entry was removed, but $left came back during the run — most likely a claude command"
      echo "running inside one of those projects re-registered them. Re-run apply:{{NORMAL}}"
      rows_of | cut -f1,4 | sed 's/^/  /'
    fi
    [ "$fail" -eq 0 ] && [ "$left" -eq 0 ]

# Run `claude plugin <action>` over every installed plugin from this marketplace,
# narrowed by an optional jq {{filter}} fragment. Single source of truth for the
# bulk enable/disable/update/uninstall recipes below — they differ ONLY in the
# action verb and the enabled-state filter, so they share this body.
[private]
_plugins-foreach action filter="":
    @echo "{{BLUE}}Running plugin {{action}} for {{marketplace}}...{{NORMAL}}"
    @CLAUDECODE= claude plugin list --json \
        | jq -r '.[] | select(.id | endswith("@{{marketplace}}")) {{filter}} | .id' \
        | while read -r p; do \
            echo "  {{action}} $p..."; \
            CLAUDECODE= claude plugin {{action}} "$p" 2>&1 | tail -1; \
        done
    @echo "{{GREEN}}Done. Restart Claude Code to apply changes.{{NORMAL}}"

# Enable all installed (currently-disabled) plugins from marketplace
[group: "plugins"]
plugins-enable: (_plugins-foreach "enable" "| select(.enabled == false)")

# Disable all installed (currently-enabled) plugins from marketplace
[group: "plugins"]
plugins-disable: (_plugins-foreach "disable" "| select(.enabled == true)")

# Update all installed plugins from marketplace
[group: "plugins"]
plugins-update: (_plugins-foreach "update")

# Uninstall all plugins from marketplace
[group: "plugins"]
plugins-uninstall: (_plugins-foreach "uninstall")

# Reinstall all plugins (uninstall → install → enable)
[group: "plugins"]
plugins-reinstall: plugins-uninstall plugins-install plugins-enable

# Run a headless `claude -p "/<skill>"` and FAIL LOUDLY when the slash command
# doesn't resolve. `claude -p` prints "Unknown command: /foo" and exits 0, so a
# bare exit-code check reports success while nothing ran. Single source of truth
# for every `claude -p "/…"` call site in this file.
# mode: "ro" (read-only) | "rw" (adds --permission-mode auto).
# dir: repo to run IN — `claude` reads the project it is launched from, so a
# per-repo action must cd first (plugins-bulk previously ran every picked repo's
# claude call from the invocation cwd, configuring that repo N times instead).
[private]
_claude-slash prompt mode="ro" dir=".":
    #!/usr/bin/env bash
    set -uo pipefail
    cd "{{dir}}" || exit 2
    out="$(mktemp)"; trap 'rm -f "$out"' EXIT
    if [ "{{mode}}" = "rw" ]; then
      CLAUDECODE= claude -p "{{prompt}}" --model {{claude_model}} --permission-mode auto </dev/null 2>&1 | tee "$out"
    else
      CLAUDECODE= claude -p "{{prompt}}" --model {{claude_model}} </dev/null 2>&1 | tee "$out"
    fi
    rc=${PIPESTATUS[0]}
    if grep -q '^Unknown command:' "$out"; then
      echo "{{RED}}Slash command did not resolve: {{prompt}}{{NORMAL}}" >&2
      echo "{{YELLOW}}Its plugin is probably not installed at USER scope — check with 'just -g plugins-install-audit', fix with 'just -g plugins-install'.{{NORMAL}}" >&2
      exit 3
    fi
    exit "$rc"

# Configure current repository to use laurigates/claude-plugins marketplace (writes .claude/settings.json and workflows)
[group: "plugins"]
plugins-setup-repo:
    @echo "{{BLUE}}Configuring Claude plugins for repository at $(pwd)...{{NORMAL}}"
    @just -g _claude-slash "/configure-claude-plugins --fix" rw

# Report current repository's Claude plugin configuration without changes
[group: "plugins"]
plugins-check-repo:
    @echo "{{BLUE}}Checking Claude plugin configuration for repository at $(pwd)...{{NORMAL}}"
    @just -g _claude-slash "/configure-claude-plugins --check-only" ro

# Audit committed project plugin pins for drift vs canonical over the whole ~/repos tree (read-only)
[group: "plugins"]
plugins-audit: (_plugins-audit-roots (env_var('HOME') / "repos"))

# Rewrite one repo's committed enabledPlugins from canonical (shows diff first)
[group: "plugins"]
plugins-sync-repo repo:
    #!/usr/bin/env bash
    # Canonical = ~/.claude/settings.json. Shows the enabledPlugins diff, then
    # writes in place (jq normalizes JSON formatting). Reversible — review with
    # `git -C <repo> diff`.
    set -uo pipefail
    canonical="$HOME/.claude/settings.json"
    target="{{repo}}"
    case "$target" in */.claude/settings.json) : ;; *) target="${target%/}/.claude/settings.json" ;; esac
    if [ ! -f "$canonical" ]; then echo "{{YELLOW}}No $canonical{{NORMAL}}"; exit 1; fi
    if [ ! -f "$target" ]; then echo "{{YELLOW}}No $target{{NORMAL}}"; exit 1; fi
    canon_ep="$(jq '.enabledPlugins // {}' "$canonical")"
    new="$(jq --argjson ep "$canon_ep" '.enabledPlugins = $ep' "$target")"
    if [ "$new" = "$(cat "$target")" ]; then echo "{{GREEN}}Already canonical: $target{{NORMAL}}"; exit 0; fi
    echo "{{BLUE}}enabledPlugins changes for $target:{{NORMAL}}"
    diff <(jq -S '.enabledPlugins // {}' "$target") <(printf '%s' "$canon_ep" | jq -S '.') || true
    printf '%s\n' "$new" > "$target"
    echo "{{GREEN}}Wrote $target — review with: git -C \"$(dirname "$(dirname "$target")")\" diff{{NORMAL}}"

# Reconcile one repo's exhaustive plugin key SET against canonical, preserving its own enable values
[group: "plugins"]
plugins-reconcile-keys repo:
    #!/usr/bin/env bash
    # The safe half of plugins-sync-repo, for unattended use (the weekly routine).
    # Membership only:
    #   +  add canonical @laurigates-claude-plugins keys the repo is MISSING, using
    #      canonical's value. This is the real functional bug: web/remote sessions
    #      have no user scope, so a plugin omitted from an exhaustive pin falls back
    #      to its manifest defaultEnabled there instead of canonical's value.
    #   -  drop keys pinned here that no longer exist in the live marketplace
    #      (renamed/removed upstream) — dead pins that can never resolve.
    #
    # Deliberately does NOT touch the value of a key present in both. Enable state
    # is stack-specific and drifts in BOTH directions on purpose: `infrastructure`
    # keeps terraform-plugin/kubernetes-plugin ON where canonical has them OFF.
    # Auto-"fixing" that would disable exactly the plugins a repo needs. Value
    # drift is reported by plugins-audit and resolved by a human.
    #
    # Applies only to EXHAUSTIVE pins (>= floor keys, same floor as plugins-audit);
    # a deliberate narrow subset is left untouched. Idempotent.
    set -uo pipefail
    repo="{{repo}}"; repo="${repo%/}"
    s="$repo/.claude/settings.json"
    canonical="$HOME/.claude/settings.json"
    mp="laurigates-claude-plugins"
    floor=30
    if [ ! -f "$s" ];         then echo "{{YELLOW}}No $s{{NORMAL}}"; exit 1; fi
    if [ ! -f "$canonical" ]; then echo "{{YELLOW}}No $canonical{{NORMAL}}"; exit 1; fi
    n="$(jq -r --arg m "$mp" '[(.enabledPlugins // {}) | keys[] | select(endswith("@"+$m))] | length' "$s" 2>/dev/null)"
    if [ -z "$n" ]; then echo "{{YELLOW}}Unreadable enabledPlugins: $s{{NORMAL}}"; exit 1; fi
    if [ "$n" -lt "$floor" ]; then echo "{{GREEN}}Deliberate subset ($n < $floor) — untouched: $repo{{NORMAL}}"; exit 0; fi
    live="$(curl -fsS "{{marketplace_url}}" | jq -c '[.plugins[].name]')" || live=""
    if [ -z "$live" ] || [ "$live" = "[]" ]; then echo "{{YELLOW}}Marketplace fetch failed — refusing to reconcile (would look like every plugin was removed){{NORMAL}}"; exit 1; fi
    # Key ORDER is preserved: the repo's kept keys stay where they are, and each
    # added key goes before the first kept key that sorts after it (so a sorted
    # object stays sorted). Writing canonical's order instead re-ordered the
    # whole block, hid the one real change in the diff, and conflicted with the
    # config-reconcile bot's PRs on the same file (claude-plugins#3758).
    new="$(jq --arg m "$mp" --argjson live "$live" --slurpfile c "$canonical" '
        ($live | map(. + "@" + $m))                                             as $liveKeys
      | (($c[0].enabledPlugins // {}) | with_entries(select((.key | endswith("@"+$m)) and (.key | IN($liveKeys[]))))) as $Canon
      | ((.enabledPlugins   // {}) | to_entries | map(select((.key | endswith("@"+$m) | not) or (.key | IN($liveKeys[]))))) as $Kept
      | ($Kept | map(.key))                                                     as $keptKeys
      | ($Canon | to_entries | map(select(.key | IN($keptKeys[]) | not)) | sort_by(.key)) as $Added
      | .enabledPlugins = (reduce $Added[] as $e ($Kept;
            (map(.key > $e.key) | index(true)) as $i
            | if $i == null then . + [$e] else .[:$i] + [$e] + .[$i:] end)
          | from_entries)
    ' "$s" 2>/dev/null)"
    if [ -z "$new" ]; then echo "{{YELLOW}}jq reconcile failed: $s{{NORMAL}}"; exit 1; fi
    if [ "$(printf '%s' "$new" | jq -S .)" = "$(jq -S . "$s")" ]; then echo "{{GREEN}}Key set already canonical: $repo{{NORMAL}}"; exit 0; fi
    echo "{{BLUE}}enabledPlugins key-set changes for $repo:{{NORMAL}}"
    diff <(jq -S '.enabledPlugins // {}' "$s") <(printf '%s' "$new" | jq -S '.enabledPlugins') || true
    printf '%s\n' "$new" > "$s"
    echo "{{GREEN}}Wrote $s — review with: git -C \"$repo\" diff{{NORMAL}}"

# ── Domain-scoped bulk install/check/re-eval across repos ─────────────────────
# Orchestration layer over the per-repo judgment skills (configure-claude-plugins,
# health-check --scope=stack, configure-repo). Enumerate a domain scope → fzf
# --multi checkbox picker → sequential per-repo action → deterministic alias
# post-pass. AI-free orchestration; per-repo judgment still runs `claude -p`.

# Enumerate guarded repo paths for a domain scope (fvh|laurigates|all)
[private]
_plugins-repos scope:
    #!/usr/bin/env bash
    set -uo pipefail
    case "{{scope}}" in
      fvh)        dirs=("$HOME/repos/ForumViriumHelsinki") ;;
      laurigates) dirs=("$HOME/repos/laurigates") ;;
      all)        dirs=("$HOME/repos/ForumViriumHelsinki" "$HOME/repos/laurigates") ;;
      *) echo "{{YELLOW}}Unknown scope: {{scope}} (use fvh|laurigates|all){{NORMAL}}" >&2; exit 2 ;;
    esac
    # Guard on `.git` (dir OR worktree file), NOT `git rev-parse` — ~/repos is
    # itself a git repo, so rev-parse falsely passes non-repos (archive/, tmp/, …).
    for d in "${dirs[@]}"; do
      [ -d "$d" ] || continue
      for e in "$d"/*/; do e="${e%/}"
        if [ -e "$e/.git" ]; then printf '%s\n' "$e"
        elif [ -f "$e/.claude/settings.json" ]; then
          printf '{{YELLOW}}FLAG{{NORMAL}} non-repo with .claude config, skipped: %s\n' "$e" >&2
        fi
      done
    done

# Annotate one repo's plugin-config state as `path<TAB>summary` (fzf row + preview + check report)
[private]
_plugins-annotate repo:
    #!/usr/bin/env bash
    set -uo pipefail
    repo="{{repo}}"; repo="${repo%/}"
    s="$repo/.claude/settings.json"
    if [ ! -f "$s" ]; then printf '%s\tsettings=MISSING\n' "$repo"; exit 0; fi
    # Alias allowlist for laurigates/claude-plugins (EXCLUDES claude-plugins-official,
    # a different marketplace). Alias = the segment after the last @ in each key.
    allow_re='^(laurigates-claude-plugins|claude-plugins|lgates-claude-plugins|laurigates-plugins)$'
    mapfile -t all_aliases < <(jq -r '(.enabledPlugins // {}) | keys[] | split("@") | .[-1]' "$s" 2>/dev/null)
    total=${#all_aliases[@]}
    # The `=()` is load-bearing: under `set -u`, bash treats a declared-but-never-
    # assigned associative array as UNBOUND, so `${#seen[@]}` below aborts the
    # recipe ("seen: unbound variable") for any repo with zero laurigates plugins
    # — exactly the repos an audit most needs to report (OLMap, kicad-mcp).
    lauri_n=0; declare -A seen=()
    for a in "${all_aliases[@]}"; do
      if [[ "$a" =~ $allow_re ]]; then lauri_n=$((lauri_n + 1)); seen["$a"]=1; fi
    done
    if [ "$lauri_n" -eq 0 ]; then status="none"
    else
      drift=0; for a in "${!seen[@]}"; do [ "$a" != "laurigates-claude-plugins" ] && drift=1; done
      if [ "$drift" -eq 1 ]; then status="{{YELLOW}}DRIFT{{NORMAL}}"; else status="ok"; fi
    fi
    mp_keys="$(jq -r '.extraKnownMarketplaces // {} | to_entries | map(select(.value.source.repo == "laurigates/claude-plugins")) | .[].key' "$s" 2>/dev/null)"
    wf=(); for f in claude.yml claude-review.yml claude-code-review.yml; do
      [ -f "$repo/.github/workflows/$f" ] && wf+=("$f")
    done
    track="tracked"
    git -C "$repo" check-ignore -q .claude/settings.json 2>/dev/null && track="gitignored"
    ann="enabled=${total} lauri=${lauri_n}"
    [ "${#seen[@]}" -gt 0 ] && ann="$ann aliases=$(printf '%s\n' "${!seen[@]}" | sort | paste -sd, -)"
    ann="$ann $status"
    [ -n "$mp_keys" ] && ann="$ann mp=$(printf '%s' "$mp_keys" | paste -sd, -)"
    [ "${#wf[@]}" -gt 0 ] && ann="$ann wf=$(IFS=,; echo "${wf[*]}")"
    ann="$ann $track"
    printf '%s\t%s\n' "$repo" "$ann"

# Normalize every laurigates alias to laurigates-claude-plugins (idempotent; edits local files even if gitignored)
[group: "plugins"]
plugins-normalize-alias repo:
    #!/usr/bin/env bash
    # Deterministic post-pass after any skill write (the skill may write the
    # `claude-plugins` alias; this reconciles it). Two parts: settings.json (jq,
    # keyed on source.repo — robust to whatever alias the skill wrote) and
    # workflows (perl). Shows a diff; re-run is a no-op ("already canonical").
    set -uo pipefail
    repo="{{repo}}"; repo="${repo%/}"
    canon="laurigates-claude-plugins"
    changed=0
    # --- settings.json -----------------------------------------------------------
    s="$repo/.claude/settings.json"
    if [ -f "$s" ]; then
      new="$(jq --arg canon "$canon" '
        ["laurigates-claude-plugins","claude-plugins","lgates-claude-plugins","laurigates-plugins"] as $allow
        | (.extraKnownMarketplaces // {}) as $m
        | (if ($m | length) > 0 then
            .extraKnownMarketplaces = ($m | to_entries
              | map(if (.value.source.repo == "laurigates/claude-plugins") then .key = $canon else . end)
              | from_entries)
          else . end)
        | .enabledPlugins = ((.enabledPlugins // {}) | to_entries
            | map((.key | split("@")) as $p
              | if (($p | length) > 1) and ($allow | index($p[-1]))
                then .key = (($p[:-1] | join("@")) + "@" + $canon) else . end)
            | from_entries)
      ' "$s" 2>/dev/null)"
      if [ -n "$new" ] && [ "$(printf '%s' "$new" | jq -S .)" != "$(jq -S . "$s")" ]; then
        echo "{{BLUE}}settings.json alias changes for $repo:{{NORMAL}}"
        diff <(jq -S '{extraKnownMarketplaces, enabledPlugins}' "$s") <(printf '%s' "$new" | jq -S '{extraKnownMarketplaces, enabledPlugins}') || true
        printf '%s\n' "$new" > "$s"
        changed=1
        if git -C "$repo" check-ignore -q .claude/settings.json 2>/dev/null; then
          echo "{{YELLOW}}note:{{NORMAL}} settings.json is gitignored — local-only, nothing to stage."
        fi
      fi
    fi
    # --- workflows ---------------------------------------------------------------
    # The (?![-\w]) lookahead is load-bearing: it protects @claude-plugins-official
    # and never rewrites the already-canonical @laurigates-claude-plugins.
    for f in claude.yml claude-review.yml claude-code-review.yml; do
      wfp="$repo/.github/workflows/$f"
      [ -f "$wfp" ] || continue
      new="$(perl -0pe 's/@(?:claude-plugins|lgates-claude-plugins|laurigates-plugins)(?![-\w])/@laurigates-claude-plugins/g' "$wfp")"
      if [ "$new" != "$(cat "$wfp")" ]; then
        echo "{{BLUE}}workflow $f alias changes for $repo:{{NORMAL}}"
        diff <(cat "$wfp") <(printf '%s' "$new") || true
        printf '%s' "$new" > "$wfp"
        changed=1
      fi
    done
    if [ "$changed" -eq 0 ]; then echo "{{GREEN}}Already canonical: $repo{{NORMAL}}"; fi

# Bulk plugin check/setup/re-eval across a domain scope via an fzf checkbox picker (never commits)
[group: "plugins"]
plugins-bulk scope action="check":
    #!/usr/bin/env bash
    # actions: check (local jq annotation, read-only) | setup (/configure-claude-plugins
    # --fix) | reeval (/health-check --scope=stack --fix) | full (/configure-repo --fix).
    # Slash commands use the BARE skill name. A `namespace:command` form
    # (/health:check, /configure:repo) is the deprecated pre-plugin syntax and
    # resolves to nothing — `claude -p` exits 0 after printing "Unknown command",
    # so the recipe would report ok and the repo be silently never processed.
    # `_claude-slash` now turns that into a hard rc=3, and cds into the repo so
    # each picked repo is the one actually configured.
    # Sequential (sibling claude subprocesses are rate-limited & per-repo expensive);
    # every claude call gets </dev/null so the picker loop never eats its stdin.
    # NOTE: reeval's fix flow uses per-category AskUserQuestion; under `-p` there is
    # no operator, so it may no-op — best run interactively. setup (--fix) is reliably
    # non-interactive.
    set -uo pipefail
    case "{{action}}" in check|setup|reeval|full) : ;; *) echo "{{YELLOW}}Unknown action: {{action}} (use check|setup|reeval|full){{NORMAL}}" >&2; exit 2 ;; esac
    mapfile -t repos < <(just -g _plugins-repos {{scope}})
    if [ "${#repos[@]}" -eq 0 ]; then echo "{{YELLOW}}No repos for scope {{scope}}.{{NORMAL}}"; exit 0; fi
    list=""
    for r in "${repos[@]}"; do list="$list$(just -g _plugins-annotate "$r" || true)"$'\n'; done
    selected="$(printf '%s' "$list" | fzf --multi --ansi --delimiter='\t' --with-nth=1.. \
      --preview 'just -g _plugins-annotate {1}' --preview-window=up,3,wrap \
      --header 'TAB=mark  ENTER=run  ESC=abort — action={{action}} scope={{scope}}')" || exit 0
    [ -z "$selected" ] && { echo "Nothing selected."; exit 0; }
    mapfile -t picked <<< "$selected"
    ok=0; failed=0
    for line in "${picked[@]}"; do
      [ -z "$line" ] && continue
      repo="${line%%$'\t'*}"
      echo ""; echo "{{BLUE}}=== {{action}} :: $repo ==={{NORMAL}}"
      rc=0
      case "{{action}}" in
        check)  just -g _plugins-annotate "$repo" ;;
        setup)  just -g _claude-slash "/configure-claude-plugins --fix" rw "$repo" || rc=$? ;;
        reeval) just -g _claude-slash "/health-check --scope=stack --fix" rw "$repo" || rc=$? ;;
        full)   just -g _claude-slash "/configure-repo --fix" rw "$repo" || rc=$? ;;
      esac
      if [ "$rc" -eq 0 ]; then echo "{{GREEN}}ok{{NORMAL}}"; ok=$((ok + 1)); else echo "{{YELLOW}}FAILED (rc=$rc){{NORMAL}}"; failed=$((failed + 1)); fi
      case "{{action}}" in
        setup|reeval|full)
          just -g plugins-normalize-alias "$repo"
          echo "Review: git -C \"$repo\" diff"
          ;;
      esac
    done
    echo ""; echo "{{GREEN}}$ok ok, $failed failed.{{NORMAL}}"

# Shared drift-audit body over one-or-more root dirs (used by plugins-audit + plugins-audit-scope)
[private]
_plugins-audit-roots +roots:
    #!/usr/bin/env bash
    # Canonical = the @laurigates-claude-plugins keys in ~/.claude/settings.json.
    # Compares ONLY that marketplace's keys (official LSPs and other-marketplace
    # aliases vary in naming and are out of scope). Flags only "exhaustive" pins
    # — an ABSOLUTE floor of laurigates keys separates them (>= 41 in practice)
    # from deliberate narrow subsets (<= 21); the floor is canonical-growth-proof,
    # unlike a %-of-canonical threshold which reclassifies drifted-behind pins as
    # subsets. Web/remote sessions have no user scope, so an exhaustive pin omitting
    # a new plugin leaves it at its manifest default there — exactly this drift.
    set -uo pipefail
    canonical="$HOME/.claude/settings.json"
    mp="laurigates-claude-plugins"
    floor=30
    if [ ! -f "$canonical" ]; then echo "{{YELLOW}}No $canonical — apply the chezmoi overlay first.{{NORMAL}}"; exit 1; fi
    lauri_keys() { jq -r --arg m "$mp" '(.enabledPlugins // {}) | keys[] | select(endswith("@"+$m)) | sub("@"+$m+"$";"")' "$1" 2>/dev/null | sort -u; }
    canon_keys="$(lauri_keys "$canonical")"
    canon_n="$(printf '%s\n' "$canon_keys" | grep -c . || true)"
    if [ "$canon_n" -eq 0 ]; then echo "{{YELLOW}}Canonical has no @$mp plugins.{{NORMAL}}"; exit 1; fi
    echo "{{BLUE}}Canonical: $canon_n @$mp plugins (~/.claude/settings.json). Exhaustive floor: $floor keys.{{NORMAL}}"
    found=0; drifted=0
    while IFS= read -r f; do
      case "$f" in *"/worktrees/"*|*"/.git/"*) continue ;; esac
      jq -e '.enabledPlugins' "$f" >/dev/null 2>&1 || continue
      keys="$(lauri_keys "$f")"
      n="$(printf '%s\n' "$keys" | grep -c . || true)"
      [ "$n" -lt "$floor" ] && continue   # deliberate subset / different marketplace — not in scope
      found=$((found + 1))
      missing="$(comm -23 <(printf '%s\n' "$canon_keys") <(printf '%s\n' "$keys"))"
      extra="$(comm -13 <(printf '%s\n' "$canon_keys") <(printf '%s\n' "$keys"))"
      valdiff="$(jq -rn --arg m "$mp" --slurpfile a "$canonical" --slurpfile b "$f" '
        ($a[0].enabledPlugins // {}) as $A | ($b[0].enabledPlugins // {}) as $B
        | [ $A | to_entries[] | select(.key | endswith("@"+$m))
            | select(($B[.key] != null) and ($B[.key] != .value)) | (.key | sub("@"+$m+"$";"")) ] | .[]' 2>/dev/null)"
      if [ -z "$missing" ] && [ -z "$extra" ] && [ -z "$valdiff" ]; then continue; fi
      drifted=$((drifted + 1))
      echo ""
      echo "{{YELLOW}}DRIFT:{{NORMAL}} $f ($n @$mp plugins)"
      [ -n "$missing" ] && { echo "  missing (canonical, not pinned):"; printf '    - %s\n' $missing; }
      [ -n "$extra" ]   && { echo "  extra (pinned, not in canonical):"; printf '    + %s\n' $extra; }
      [ -n "$valdiff" ] && { echo "  state drift (enabled differs from canonical):"; printf '    ~ %s\n' $valdiff; }
    done < <(find {{roots}} -type f -path "*/.claude/settings.json" 2>/dev/null)
    echo ""
    echo "{{GREEN}}Scanned $found exhaustive-pinned repo(s); $drifted drifted.{{NORMAL}}"
    [ "$drifted" -gt 0 ] && echo "Bring one to canonical: just plugins-sync-repo <repo-path>"

# Audit committed project plugin pins for drift vs canonical over one domain scope (read-only)
[group: "plugins"]
plugins-audit-scope scope:
    #!/usr/bin/env bash
    set -uo pipefail
    case "{{scope}}" in
      fvh)        roots=("$HOME/repos/ForumViriumHelsinki") ;;
      laurigates) roots=("$HOME/repos/laurigates") ;;
      all)        roots=("$HOME/repos/ForumViriumHelsinki" "$HOME/repos/laurigates") ;;
      *) echo "{{YELLOW}}Unknown scope: {{scope}} (use fvh|laurigates|all){{NORMAL}}" >&2; exit 2 ;;
    esac
    just -g _plugins-audit-roots "${roots[@]}"
