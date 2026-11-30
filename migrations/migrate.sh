#!/usr/bin/env bash
# migrate.sh — run the one-off per-machine migrations under migrations/.
#
# A migration is a cleanup that `chezmoi apply` cannot do: deleting a target
# chezmoi now ignores, uninstalling a tool dropped from an install list,
# unloading a retired LaunchAgent. Each lives in its own script named
# YYYY-MM-DD-<slug>.sh (the date of the commit that required it), with a
# metadata header and a `check` / `apply` interface. See migrations/README.md.
#
# Usage: migrate.sh [list|run|count|validate|expired]
#   list      pending migrations for this machine, with what each found (default)
#   run       prompt y/n/s for each pending migration
#               y  apply it and record "applied"
#               n  record "declined"; never asked again on this machine
#               s  (or Enter, or end of input) skip; asked again next time
#   count     number of pending migrations (for the chezmoi apply nudge)
#   validate  check every migration's metadata header; exit 1 on a problem
#   expired   list migrations past their expiry date; exit 1 if any
#
# A migration is pending when its os matches, it has not expired, this
# machine's state file has no record of it, and its `check` exits 0.
#
# Environment (defaults are the real locations; tests override them):
#   MIGRATIONS_DIR    directory holding the migrations (this script's own)
#   MIGRATIONS_STATE  per-machine record of applied/declined migrations
#                     (${XDG_STATE_HOME:-~/.local/state}/dotfiles/migrations.tsv)
#   MIGRATIONS_OS     darwin | linux (from uname -s)
#   MIGRATIONS_TODAY  YYYY-MM-DD (today)
#   NO_COLOR / FORCE_COLOR  colour off / on; by default on only on a terminal

set -euo pipefail

# Migrations run under the interpreter running this script, so a run under
# macOS /bin/bash (3.2) checks them under 3.2 too.
SH="${BASH:-bash}"
# shellcheck source=migrations/lib.sh
. "$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/lib.sh"
DIR="${MIGRATIONS_DIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)}"
STATE="${MIGRATIONS_STATE:-${XDG_STATE_HOME:-$HOME/.local/state}/dotfiles/migrations.tsv}"
TODAY="${MIGRATIONS_TODAY:-$(date +%F)}"
if [ -z "${MIGRATIONS_OS:-}" ]; then
    case "$(uname -s)" in
        Darwin) MIGRATIONS_OS=darwin ;;
        Linux) MIGRATIONS_OS=linux ;;
        *) MIGRATIONS_OS=other ;;
    esac
fi

DATE_RE='^[0-9]{4}-[0-9]{2}-[0-9]{2}$'
COMMIT_RE='^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+@[0-9a-f]{7,40}$'
REF_RE='^[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+#[0-9]+$'

migrations() {
    local f
    for f in "$DIR"/[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]-*.sh; do
        [ -f "$f" ] && echo "$f"
    done
    return 0
}

# meta <file> <key>: value of "# key: value" in the header (first 20 lines).
meta() { sed -n "1,20s/^# $2: //p" "$1" | head -n 1; }

# meta_words <file> <key>: the value's space-separated words, one per line,
# without glob expansion.
meta_words() {
    local w
    read -ra w <<<"$(meta "$1" "$2")"
    if [ "${#w[@]}" -gt 0 ]; then printf '%s\n' "${w[@]}"; fi
}

id_of() { local b; b=$(basename "$1"); echo "${b%.sh}"; }

recorded() { [ -f "$STATE" ] && awk -F'\t' -v id="$1" '$1 == id { f = 1 } END { exit !f }' "$STATE"; }

record() {
    mkdir -p "$(dirname "$STATE")"
    printf '%s\t%s\t%s\n' "$1" "$2" "$TODAY" >>"$STATE"
}

expired() { [[ "$(meta "$1" expires)" < "$TODAY" ]]; }

os_matches() {
    local os; os=$(meta "$1" os)
    [ "$os" = any ] || [ "$os" = "$MIGRATIONS_OS" ]
}

# field <label> <value> [colour]: one indented "label  value" row, the label
# padded so the values line up.
field() { printf '   %s%-8s%s %s\n' "${3:-$C_DIM}" "$1" "$C_RESET" "$2"; }

# urls <file>: commit and issue/PR links, one labelled row each.
urls() {
    local t
    while IFS= read -r t; do
        field commit "https://github.com/${t%@*}/commit/${t#*@}"
    done < <(meta_words "$1" commit)
    while IFS= read -r t; do
        field ref "https://github.com/${t%#*}/issues/${t#*#}"
    done < <(meta_words "$1" refs)
}

# describe <file> <check output> [n/total]: a block per migration — bold
# heading, description, what check found (yellow), then the trace links and
# expiry dimmed.
describe() {
    local f=$1 found=$2 pos=${3:-} line
    echo
    printf '%s▸ %s%s%s%s\n' "$C_BOLD$C_CYAN" "$(id_of "$f")" "$C_RESET" \
        "${pos:+ ${C_DIM}[$pos]}" "${pos:+$C_RESET}"
    echo "   $(meta "$f" description)"
    if [ -n "$found" ]; then
        while IFS= read -r line; do field found "$line" "$C_YELLOW"; done <<<"$found"
    fi
    urls "$f"
    field expires "$(meta "$f" expires)"
}

# summary <n>: closing line of list.
summary() {
    if [ "$1" -eq 0 ]; then ok "No pending migrations for this machine ($MIGRATIONS_OS)."
    else echo; printf '%s%s pending migration(s)%s for this machine (%s). Review with: just migrate\n' \
        "$C_BOLD$C_YELLOW" "$1" "$C_RESET" "$MIGRATIONS_OS"; fi
}

# Fills PENDING (files) and FOUND (check output, same index). Returns 1 when
# a check failed with a status other than 0 or 1.
PENDING=()
FOUND=()
collect() {
    local f out rc line errors=0
    PENDING=(); FOUND=()
    while IFS= read -r f; do
        expired "$f" && continue
        os_matches "$f" || continue
        recorded "$(id_of "$f")" && continue
        rc=0; out=$("$SH" "$f" check 2>&1) || rc=$?
        case $rc in
            0) PENDING+=("$f"); FOUND+=("$out") ;;
            1) ;;
            *) err "$(id_of "$f"): check exited $rc"
               [ -n "$out" ] && while IFS= read -r line; do echo "  $line" >&2; done <<<"$out"
               errors=1 ;;
        esac
    done < <(migrations)
    return $errors
}

cmd_count() { local rc=0; collect || rc=$?; echo "${#PENDING[@]}"; return $rc; }

cmd_list() {
    local rc=0 i=0
    collect || rc=$?
    while [ "$i" -lt "${#PENDING[@]}" ]; do
        describe "${PENDING[$i]}" "${FOUND[$i]}"
        i=$((i + 1))
    done
    summary "${#PENDING[@]}"
    return $rc
}

cmd_run() {
    local rc=0 i=0 f found id ans eof=0 total applied=0 declined=0 skipped=0 failed=0
    collect || rc=$?
    total=${#PENDING[@]}
    if [ "$total" -eq 0 ]; then ok "No pending migrations."; return $rc; fi
    while [ "$i" -lt "$total" ]; do
        f=${PENDING[$i]}; found=${FOUND[$i]}; id=$(id_of "$f"); i=$((i + 1))
        describe "$f" "$found" "$i/$total"
        if [ $eof -eq 1 ]; then ans=s; else
            printf '   %sApply?%s %sy%s yes  %sn%s no, never ask again  %ss%s skip for now %s›%s ' \
                "$C_BOLD" "$C_RESET" "$C_BOLD$C_GREEN" "$C_RESET" "$C_BOLD$C_RED" "$C_RESET" \
                "$C_BOLD$C_YELLOW" "$C_RESET" "$C_DIM" "$C_RESET"
            IFS= read -r ans || { eof=1; ans=s; echo; }
        fi
        case "$ans" in
            y | Y | yes)
                if "$SH" "$f" apply; then record "$id" applied; printf '   '; ok "applied"; applied=$((applied + 1))
                else printf '   ' >&2; err "apply failed; not recorded"; rc=1; failed=$((failed + 1)); fi ;;
            n | N | no) record "$id" declined; printf '   %s– declined, will not ask again%s\n' "$C_DIM" "$C_RESET"
                declined=$((declined + 1)) ;;
            *) printf '   %s→ skipped, will ask again next time%s\n' "$C_YELLOW" "$C_RESET"; skipped=$((skipped + 1)) ;;
        esac
    done
    echo
    printf '%sDone:%s %s%d applied%s · %d declined · %s%d skipped%s' "$C_BOLD" "$C_RESET" \
        "$C_GREEN" "$applied" "$C_RESET" "$declined" "$C_YELLOW" "$skipped" "$C_RESET"
    if [ "$failed" -gt 0 ]; then printf ' · %s%d failed%s' "$C_RED" "$failed" "$C_RESET"; fi
    echo
    return $rc
}

cmd_validate() {
    local f id k v t problems=0
    bad() { printf '%sinvalid:%s %s: %s\n' "$C_RED" "$C_RESET" "$id" "$*" >&2; problems=1; }
    while IFS= read -r f; do
        id=$(id_of "$f")
        for k in description os commit refs added expires; do
            [ -n "$(meta "$f" "$k")" ] || bad "missing '# $k:'"
        done
        v=$(meta "$f" os)
        case "$v" in any | darwin | linux | "") ;; *) bad "os '$v' is not any|darwin|linux" ;; esac
        for k in added expires; do
            v=$(meta "$f" "$k")
            [ -z "$v" ] || [[ "$v" =~ $DATE_RE ]] || bad "$k '$v' is not YYYY-MM-DD"
        done
        [[ "$(meta "$f" added)" < "$(meta "$f" expires)" ]] || bad "expires is not after added"
        while IFS= read -r t; do [[ "$t" =~ $COMMIT_RE ]] || bad "commit '$t' is not owner/repo@sha"; done < <(meta_words "$f" commit)
        while IFS= read -r t; do [[ "$t" =~ $REF_RE ]] || bad "ref '$t' is not owner/repo#N"; done < <(meta_words "$f" refs)
        grep -qE '^migration_main "\$@"|check\)' "$f" || bad "neither migration_main nor a check) case"
    done < <(migrations)
    return $problems
}

cmd_expired() {
    local f found=0
    while IFS= read -r f; do
        if expired "$f"; then
            printf '%sexpired:%s %s (%s); delete it from migrations/\n' "$C_YELLOW" "$C_RESET" "$(id_of "$f")" "$(meta "$f" expires)"
            found=1
        fi
    done < <(migrations)
    return $found
}

case "${1:-list}" in
    list) cmd_list ;;
    run) cmd_run ;;
    count) cmd_count ;;
    validate) cmd_validate ;;
    expired) cmd_expired ;;
    -h | --help) sed -n '2,30p' "$0" ;;
    *) echo "usage: $0 [list|run|count|validate|expired]" >&2; exit 2 ;;
esac
