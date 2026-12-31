#!/usr/bin/env bash
# Regression test for always-loaded Claude global context (exact_dot_claude/).
#
# Everything under ~/.claude/rules/ WITHOUT `paths:` frontmatter — plus
# ~/.claude/CLAUDE.md — loads into EVERY session in EVERY project. This test
# pins the context-bloat regressions that prompted the 2026-07 cleanup
# (PR #300, which moved ~28 KB of repo-specific rules to .claude/rules/):
#
#   A. Total always-loaded budget — the sum of unconditional rule bytes +
#      CLAUDE.md must stay under TOTAL_BUDGET_BYTES. Grows past it → migrate
#      repo-specific rules to a project .claude/rules/, add `paths:`
#      frontmatter, split into a skill, or distill.
#   B. Per-file cap — no single unconditional rule over PER_FILE_CAP_BYTES.
#      (chezmoi-conventions.md hit 17 KB before it was moved out.)
#   C. Repo-specific content markers — global rules referencing dotfiles-repo
#      internals (.chezmoidata, dot_zshrc.tmpl, mise run lint, …) belong in
#      the repo-scoped .claude/rules/, not the global tree. Incidental
#      mentions are allowlisted per file; new hits fail until migrated or
#      consciously excepted.
#   D. Frontmatter validity — a rule opening with `---` must declare a
#      non-empty `paths:` list and close the frontmatter block; a typo here
#      silently makes the rule load unconditionally.
#
# Every run prints headroom=N, and warns (without failing) once the surface
# passes WARN_PERCENT of the budget, so the diet can happen before the gate
# turns into a hard stop (laurigates/claude-plugins#2324).
#
# Pure-text checks: bash + git + awk only, no network, no marketplace.
#
# Usage: tests/test-claude-context-budget.sh [--self-test] [--check-dir DIR]
#   --self-test      run the checks against planted fixtures: under the warn
#                    line, past it, and over the budget
#   --check-dir DIR  check DIR instead of this repo (used by --self-test)

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SELF_PATH="$SCRIPT_DIR/$(basename "${BASH_SOURCE[0]}")"
CHEZMOI_DIR="$(dirname "$SCRIPT_DIR")"
MODE=check
while [ $# -gt 0 ]; do
    case "$1" in
        --self-test) MODE=self ;;
        --check-dir) CHEZMOI_DIR="$2"; shift ;;
        -h | --help) sed -n '2,/^set -uo/p' "$SELF_PATH" | sed '$d'; exit 0 ;;
        *) echo "unknown argument: $1" >&2; exit 2 ;;
    esac
    shift
done

RULES_DIR="exact_dot_claude/exact_rules"
GLOBAL_CLAUDE_MD="exact_dot_claude/CLAUDE.md"

# --- Budgets --------------------------------------------------------------
# Baseline history: 148,588 at introduction (2026-07); 98,956 after the
# same-month consolidation wave (git-hazards merge, path-scoping, skill
# pointers). Headroom is deliberate but small: hitting the budget should
# trigger a cleanup pass, not a bump. Ratchet DOWN when cleanups land;
# raising it needs a justification in the commit message.
#
# 2026-07-28 → 114,000. Justification: the surface had reached 109,998 of
# 110,000 (2 bytes free), so the budget had stopped being a cleanup trigger
# and become a hard stop on *any* new rule content. The additions that hit it
# were compressed ~50% first and both host files brought back under
# PER_FILE_CAP_BYTES. The cleanup pass is deferred, not skipped — the standing
# candidate is exact_dot_claude/exact_rules/multi-model-delegation.md (~6.6 kB),
# which largely duplicates the agent-patterns-plugin:multi-model-delegation
# skill and is a CONSOLIDATE per meta-context-diet; it was being edited by a
# concurrent session at the time. Ratchet back toward 110,000 once it lands.
#
# 2026-08-09 → 120,000. Justified on a PREMISE THAT WAS FALSE, corrected here
# on 2026-08-19. The comment claimed "the 2026-07-28 cleanup DID land:
# multi-model-delegation went 6,607 → 493 bytes (a skill pointer), freeing
# 6.1 kB". It had not: the file was still 6,607 bytes when dotfiles #353 began,
# so those 6.1 kB were booked as freed while still sitting on the surface. The
# real reading at that bump was therefore ~6 kB worse than recorded, and the
# 110,000 ratchet-down target was written off as unreachable on the strength of
# a consolidation that had not happened. Lesson, and the reason this note stays:
# a budget bump must cite MEASURED bytes on disk, never a cleanup believed to
# have landed. The rest of that entry stands — the surface genuinely was at
# 113,990 of 114,000 (10 bytes free) when a 1,381-byte rule was refused, and at
# that margin the gate has no signal left: it cannot distinguish "this addition
# is not worth its bytes" from "nothing fits", and it forces whoever writes the
# next rule to adjudicate someone else's, mid-task, often against files other
# sessions have open. See laurigates/claude-plugins#2324 for the proposal to
# warn at ~95% and print headroom on the passing path.
#
# 2026-08-19 → 86,000 (RATCHET DOWN, -34,000). laurigates/dotfiles #353 promoted
# nine always-loaded rules into the claude-plugins marketplace, leaving pointer
# stubs at the same paths, and split tool-use-patterns.md. multi-model-delegation
# finally landed too (6,607 → 756). Measured on disk after the promotion:
#
#   unconditional_rule_bytes + CLAUDE.md = 80,463   (38 unconditional rules)
#   path_scoped_bytes                    = 45,435   (not counted; loads on match)
#
# That is 35,805 bytes below the 116,268 recorded at the last bump, so 120,000
# had stopped being a cleanup trigger — it left 39.5 kB of headroom, roughly
# half the surface itself. New ceiling 86,000 keeps 5,537 bytes (6.4%) free.
# Deliberately NOT squeezed to the historical ~2 kB margin: #2324's finding is
# that a razor-thin margin destroys the gate's signal and makes every new rule
# an adjudication of someone else's. 6.4% is enough for a normal addition and
# still small enough that a second one triggers a cleanup pass. Ratchet again
# when the next consolidation lands.
#
# 2026-09-08 → 92,000. The surface reached 85,979 of 86,000 (21 bytes free) on
# origin/main at a0a3eb2, so the 5,537-byte margin the 2026-08-19 ratchet set
# aside had been fully consumed and the gate was again a hard stop on any new
# unconditional content rather than a cleanup trigger — the state #2324
# describes, where the gate cannot distinguish "this addition is not worth its
# bytes" from "nothing fits". Measured on disk in a clean worktree off
# origin/main, before and after the addition that hit it:
#
#   unconditional_rule_bytes + CLAUDE.md = 85,979   (39 unconditional rules)
#   after a 620-byte CLAUDE.md addition  = 86,599
#   path_scoped_bytes                    = 55,459   (not counted; loads on match)
#
# 92,000 leaves 5,401 bytes (5.9%) free above the post-addition reading — the
# same margin the last ratchet chose deliberately (5,537 / 6.4%) and for the
# same reason: enough for one normal addition, small enough that a second
# triggers a cleanup pass.
#
# NO cleanup is claimed here. This is a bump, not a ratchet, and per the
# 2026-08-19 correction above it cites only bytes measured on disk. The surface
# grew 80,463 → 85,979 (+5,516) since that ratchet with no consolidation in
# between; that growth is untriaged and is the debt this bump defers. Ratchet
# back toward 86,000 when the next consolidation lands.
#
# 2026-09-12 → 104,000. Two new always-loaded zsh gotchas (`$VAR:word` as a
# history modifier; `path` tied to `PATH`) plus a third fabrication form added
# to never-fabricate-test-identifiers.md brought the surface to 97,909 of
# 92,000 — over budget, with the 5,401-byte margin from the last bump already
# spent by untriaged growth in between. Measured on disk in a clean worktree
# off origin/main:
#
#   unconditional_rule_bytes + CLAUDE.md = 91,156   (39 unconditional rules)
#   after this addition (+6,753)         = 97,909
#   path_scoped_bytes                    = 58,140   (not counted; loads on match)
#
# 104,000 leaves 6,091 bytes (6.2%) free above the post-addition reading — the
# same margin range the last two ratchets chose deliberately (5,537 / 6.4% and
# 5,401 / 5.9%), for the same reason: enough for one normal addition, small
# enough that a second triggers a cleanup pass.
#
# NO cleanup is claimed here. This is a bump, not a ratchet. Ratchet back
# toward 92,000 when the next consolidation lands.
#
# Next cleanup candidates (largest unconditional, re-measured 2026-09-12 in a
# clean worktree). tool-use-patterns.md and git-hazards.md have grown
# considerably since the 2026-09-08 reading (5,890 B / not listed →
# 8,801 B / 7,727 B) with no consolidation in between.
#   tool-use-patterns.md 8,801 B · git-hazards.md 7,727 B
#   never-fabricate-test-identifiers.md 6,917 B · communication.md 6,284 B
#   offload-to-deterministic-substrate.md 5,378 B
#
# 2026-09-21 → 104,000 (UNCHANGED, cleanup landed). dotfiles #428 pushed the
# surface to 105,649 of 104,000 — over budget, and origin/main was red on this
# gate. The four always-loaded zsh rules (colon-modifiers 2,123 · equals-expansion
# 1,846 · no-word-splitting 2,455 · special-variables-path 2,819 = 9,243 B) were
# promoted to tools-plugin:zsh-gotchas, leaving one 1,486-byte pointer stub.
# Measured on disk in a clean worktree off origin/main:
#
#   before the promotion                 = 105,649   (44 unconditional rules)
#   after  the promotion (-7,757)        =  97,892   (41 unconditional rules)
#   path_scoped_bytes                    =  58,140   (not counted; loads on match)
#
# The ceiling stays at 104,000 rather than ratcheting: it now leaves 6,108 bytes
# (6.2%) free, which is the margin the last two entries chose deliberately
# (5,537 / 6.4% and 5,401 / 5.9%). Ratcheting to ~103,800 would move the number
# without changing what the gate does. This entry is a ratchet in substance — the
# 6,091 bytes the 2026-09-12 bump deferred as untriaged debt are now repaid by a
# real consolidation, not by a larger number.
#
# Next cleanup candidate is unchanged: tool-use-patterns.md, now 9,447 B after
# the gh api -f entry, within 553 B of PER_FILE_CAP_BYTES. (Done in the
# 2026-09-24 entry below.)
#
# 2026-09-24 → 78,400 (RATCHET DOWN, -25,600). Wave 2 of the context diet
# promoted four always-loaded rules to plugin skills, leaving stubs that keep
# only their decision-time gate lines: tool-use-patterns.md 9,447 → 1,625
# (agent-patterns-plugin:harness-tool-errors, code-quality-plugin:ast-grep-search,
# git-plugin:gh-cli-agentic, agent-patterns-plugin:tool-result-traps),
# git-hazards.md 7,727 → 1,392 (git-plugin:git-local-hazards),
# never-fabricate-test-identifiers.md 6,917 → 1,023
# (agent-patterns-plugin:probe-input-integrity), and
# diagnose-at-the-failure-point.md 4,901 → 864
# (code-quality-plugin:debugging-methodology). Measured on disk in a clean
# worktree off origin/main at 7b39ac5:
#
#   before the promotion                 = 97,892   (41 unconditional rules)
#   after  the promotion (-24,088)       = 73,804   (41 unconditional rules)
#   path_scoped_bytes                    = 59,330   (not counted; loads on match)
#
# 78,400 leaves 4,596 bytes (5.9%) free — within the percentage range the
# earlier entries chose (5.9–6.4%), for the same reason. The absolute margin is
# the smallest yet because the surface is the smallest yet. The
# skills live in laurigates/claude-plugins; until that release is installed the
# stubs point at skills a session does not yet have, which is a reachability
# gap, not a byte-count one.
#
# Next cleanup candidates (largest unconditional, measured 2026-09-24):
#   communication.md 6,284 B · offload-to-deterministic-substrate.md 5,378 B
#   skill-and-agent-catalog-check.md 4,039 B
#
# 2026-11-11 → 76,753 (RATCHET DOWN, -1,647). dotfiles #575 deleted
# kitty-agent-interaction.md; kitty-plugin:kitty-remote-control carries its
# content on demand. The two rules that name the image skill now use the
# plugin-qualified name (+26 bytes). Measured on disk in a worktree off
# origin/main at d295def:
#
#   before the change                    = 56,631
#   after  the change (-1,647)           = 54,984
#
# The budget moves by the measured change only; the remaining margin is
# unchanged at 21,769 bytes.
#
# 2026-11-24 → 74,653 (RATCHET DOWN, -2,100). The 2026-11-24 context diet
# leaned prefer-claude-schedulers.md (table to docs/scheduled-work.md),
# merged duplicate principles in code-quality.md, and moved inline incident
# notes from communication.md and copy-paste-commands.md to
# docs/rules-evidence.md. Measured on disk in a worktree off origin/main at
# d7ae157:
#
#   before the change                    = 56,554
#   after  the change (-2,100)           = 54,454
#
# The budget moves by the measured change only; the remaining margin is
# unchanged at 20,199 bytes (additions since the 2026-11-11 entry had taken
# it down from 21,769).
#
# 2026-12-08 → 71,701 (RATCHET DOWN, -2,952). The 2026-12-08 context diet
# promoted browser-secret-handoff.md (agent-patterns-plugin:
# browser-secret-handoff) and capture-the-real-web-request.md (api-plugin:
# web-form-replay) to skills; each rule keeps a pointer stub with its
# invariant. Measured on disk in a worktree off origin/main at 000501a:
#
#   before the change                    = 63,433
#   after  the change (-2,952)           = 60,481
#
# The budget moves by the measured change only; the remaining margin is
# unchanged at 11,220 bytes (additions since the 2026-11-24 entry had taken
# it down from 20,199).
#
# 2026-12-15 → 70,518 (RATCHET DOWN, -1,183). The 2026-12-15 context diet
# promoted review-suggested-changes.md to git-plugin:github-review-suggestions;
# the rule keeps a pointer stub with its post-only-when-asked invariant.
# Measured on disk in a worktree off origin/main at 5f2c3f0:
#
#   before the change                    = 62,069
#   after  the change (-1,183)           = 60,886
#
# The budget moves by the measured change only; the remaining margin is
# unchanged at 9,632 bytes (additions since the 2026-12-08 entry had taken it
# down from 11,220).
#
# 2026-12-29 → 69,468 (RATCHET DOWN, -1,050). The 2026-12-29 context diet
# leaned prefer-claude-schedulers.md to a pointer at docs/scheduled-work.md,
# which already carried the substrate table; the rule keeps its trigger and
# the Claude-creates-routines invariant. Measured on disk in a worktree off
# origin/main at 622b339:
#
#   before the change                    = 63,287
#   after  the change (-1,050)           = 62,237
#
# The budget moves by the measured change only; the remaining margin is
# unchanged at 7,231 bytes (additions since the 2026-12-15 entry had taken it
# down from 9,632).
TOTAL_BUDGET_BYTES=69468
# Largest unconditional rule at introduction: 8,758 bytes.
PER_FILE_CAP_BYTES=10000
# Above this share of TOTAL_BUDGET_BYTES the run passes with a WARN line.
WARN_PERCENT=95

# --- Repo-specific markers ------------------------------------------------
# Content matching these belongs in the repo-scoped .claude/rules/, not in
# the global tree that loads everywhere.
MARKERS='\.chezmoidata|dot_zshrc|mise run lint|exact_dot_claude/|\.chezmoiignore|run_onchange|private_dot_config/'
# Allowlisted incidental mentions (pointers/examples, not repo-specific
# content). Format: one rule filename per line. Adding to this list is a
# conscious decision — prefer migrating the rule instead.
MARKER_ALLOWLIST=(
    # pr-merge-hazards.md was allowlisted for "points at the global justfile
    # recipe source"; that `just -g branch-audit` line moved to
    # git-plugin:git-merge-hazards in dotfiles #353, so the stub trips no
    # marker and the entry was removed (verified: grep -E "$MARKERS" is empty).
    claude-plugins-freshness.md    # names the overlay file as source of truth
    path-scoped-rules.md           # chezmoi globs as frontmatter *examples*
    zsh-pattern-expansion-extended-glob.md  # names dot_zshrc.tmpl as one scope example
)

RED='\033[0;31m'; GREEN='\033[0;32m'; YELLOW='\033[0;33m'; BLUE='\033[0;34m'; NC='\033[0m'
pass_count=0; fail_count=0
log_test() { echo -e "${BLUE}TEST:${NC} $*"; }
log_pass() { echo -e "${GREEN}✓ PASS:${NC} $*"; ((pass_count++)); }
log_fail() { echo -e "${RED}✗ FAIL:${NC} $*"; ((fail_count++)); }

# A file has frontmatter iff line 1 is exactly `---`. It is path-scoped iff that
# frontmatter carries a `paths:` key: a block holding only metadata (`reviewed:`,
# read by the config-drift staleness check) still loads unconditionally.
has_frontmatter() { [[ "$(head -1 "$1")" == "---" ]]; }
frontmatter() { awk 'NR==1 {next} /^---$/ {exit} {print}' "$1"; }
is_path_scoped() { has_frontmatter "$1" && grep -q '^paths:' < <(frontmatter "$1"); }
# Keys a frontmatter block may hold without `paths:`. Anything else (a `path:`
# typo above all) would silently make the rule unconditional, so Check D fails it.
METADATA_KEYS='created|modified|reviewed'

# ----------------------------------------------------------------------------
# Check A: total always-loaded budget
# ----------------------------------------------------------------------------
check_total_budget() {
    log_test "Always-loaded global context stays under ${TOTAL_BUDGET_BYTES} bytes"
    local total=0 scoped=0 f sz
    for f in "$RULES_DIR"/*.md; do
        sz=$(wc -c < "$f")
        if is_path_scoped "$f"; then
            scoped=$((scoped + sz))
        else
            total=$((total + sz))
        fi
    done
    local claude_md_sz
    claude_md_sz=$(wc -c < "$GLOBAL_CLAUDE_MD")
    total=$((total + claude_md_sz))
    echo "  unconditional_rule_bytes+claude_md=${total} path_scoped_bytes=${scoped} budget=${TOTAL_BUDGET_BYTES}"
    local headroom=$((TOTAL_BUDGET_BYTES - total))
    local warn_at=$((TOTAL_BUDGET_BYTES * WARN_PERCENT / 100))
    echo "  headroom=${headroom} warn_at=${warn_at} (${WARN_PERCENT}%)"
    if (( total <= TOTAL_BUDGET_BYTES )); then
        log_pass "Always-loaded total ${total} <= ${TOTAL_BUDGET_BYTES}"
        if (( total > warn_at )); then
            echo -e "${YELLOW}⚠ WARN:${NC} always-loaded total ${total} is past ${WARN_PERCENT}% of the budget (${headroom} bytes left)."
            echo "    Plan a context diet now, before an addition fails this gate."
            print_remedies
        fi
    else
        log_fail "Always-loaded total ${total} exceeds budget ${TOTAL_BUDGET_BYTES}"
        print_remedies
    fi
}

print_remedies() {
    local f
    echo "    Remedies: migrate repo-specific rules to a project .claude/rules/,"
    echo "    add 'paths:' frontmatter to narrow-trigger rules, split content"
    echo "    into an on-demand skill, or distill verbose rules. The"
    echo "    agent-patterns-plugin:meta-context-diet skill audits the rules for"
    echo "    candidates."
    echo "    Largest unconditional rules:"
    for f in "$RULES_DIR"/*.md; do
        is_path_scoped "$f" || wc -c "$f"
    done | sort -rn | head -5 | sed 's/^/      /'
}

# ----------------------------------------------------------------------------
# Check B: per-file cap for unconditional rules
# ----------------------------------------------------------------------------
check_per_file_cap() {
    log_test "No unconditional global rule exceeds ${PER_FILE_CAP_BYTES} bytes"
    local bad=0 f sz
    for f in "$RULES_DIR"/*.md; do
        is_path_scoped "$f" && continue
        sz=$(( $(wc -c < "$f") ))
        if (( sz > PER_FILE_CAP_BYTES )); then
            log_fail "$(basename "$f") is ${sz} bytes (cap ${PER_FILE_CAP_BYTES}) — path-scope, split, migrate, or convert to a skill"
            bad=1
        fi
    done
    (( bad == 0 )) && log_pass "All unconditional rules under ${PER_FILE_CAP_BYTES} bytes"
}

# ----------------------------------------------------------------------------
# Check C: repo-specific content markers in global rules
# ----------------------------------------------------------------------------
check_repo_specific_markers() {
    log_test "Global rules free of dotfiles-repo-specific markers (allowlist excepted)"
    local bad=0 f base
    for f in "$RULES_DIR"/*.md; do
        base="$(basename "$f")"
        local allowed=""
        local a
        for a in "${MARKER_ALLOWLIST[@]}"; do
            [[ "$base" == "$a" ]] && allowed=1 && break
        done
        [[ -n "$allowed" ]] && continue
        if grep -nE "$MARKERS" "$f" >/dev/null 2>&1; then
            log_fail "$base references repo-specific paths — migrate to .claude/rules/ or allowlist consciously:"
            grep -nE "$MARKERS" "$f" | head -3 | sed 's/^/      /'
            bad=1
        fi
    done
    (( bad == 0 )) && log_pass "No unexpected repo-specific markers in global rules"
}

# ----------------------------------------------------------------------------
# Check D: frontmatter validity
# ----------------------------------------------------------------------------
check_frontmatter_validity() {
    log_test "Frontmatter closes; 'paths:' lists are non-empty; other blocks hold metadata only"
    local bad=0 f stray
    for f in "$RULES_DIR"/*.md; do
        has_frontmatter "$f" || continue
        # The closing --- must exist within the first 30 lines.
        if ! awk 'NR>1 && NR<=30 && /^---$/ {found=1} END {exit !found}' "$f"; then
            log_fail "$(basename "$f"): frontmatter never closes (missing second '---')"
            bad=1
            continue
        fi
        if is_path_scoped "$f"; then
            if ! grep -qE '^[[:space:]]+-[[:space:]]+"' < <(frontmatter "$f"); then
                log_fail "$(basename "$f"): 'paths:' list is empty"
                bad=1
            fi
            continue
        fi
        stray=$(frontmatter "$f" | grep -vE "^(${METADATA_KEYS}):" | grep -v '^[[:space:]]*$' || true)
        if [[ -n "$stray" ]]; then
            log_fail "$(basename "$f"): frontmatter without 'paths:' holds non-metadata: ${stray%%$'\n'*}"
            bad=1
        fi
    done
    (( bad == 0 )) && log_pass "All frontmatter blocks are well-formed"
}

# ----------------------------------------------------------------------------
# Self-test: plant a rules tree at a chosen share of the budget and check the
# report. Each case runs this script with --check-dir against its fixture.
# ----------------------------------------------------------------------------
self_test() {
    local work st_bad=0 st_total=0
    work="$(mktemp -d "${TMPDIR:-/tmp}/test-context-budget.XXXXXX")"
    trap 'rm -rf "$work"' RETURN

    # case <name> <total bytes> <expected exit> <grep -E that must match> <grep -E that must not match>
    run_case() {
        local name="$1" bytes="$2" want_exit="$3" must="$4" mustnot="$5"
        local dir="$work/$name" out rc
        mkdir -p "$dir/exact_dot_claude/exact_rules"
        printf 'x' > "$dir/exact_dot_claude/CLAUDE.md"
        # Split across two files so neither trips PER_FILE_CAP_BYTES.
        local n=$(( (bytes - 1) / 8 + 1 )) i
        for i in 1 2 3 4 5 6 7 8; do
            head -c "$n" /dev/zero | tr '\0' 'a' > "$dir/exact_dot_claude/exact_rules/r$i.md"
        done
        # Trim the last file so the total is exact.
        local over=$(( 8 * n + 1 - bytes ))
        head -c $(( n - over )) /dev/zero | tr '\0' 'a' > "$dir/exact_dot_claude/exact_rules/r8.md"
        out="$(bash "$SELF_PATH" --check-dir "$dir" 2>&1)"; rc=$?
        st_total=$((st_total + 1))
        local ok=1
        [ "$rc" -eq "$want_exit" ] || ok=0
        grep -qE "$must" <<<"$out" || ok=0
        if [ -n "$mustnot" ] && grep -qE "$mustnot" <<<"$out"; then ok=0; fi
        if [ "$ok" -eq 1 ]; then
            log_pass "self-test $name (exit $rc)"
        else
            log_fail "self-test $name: exit $rc (want $want_exit), must match /$must/, must not match /$mustnot/"
            printf '      %s\n' "${out//$'\n'/$'\n'      }"
            st_bad=$((st_bad + 1))
        fi
    }

    local b=$TOTAL_BUDGET_BYTES warn=$((TOTAL_BUDGET_BYTES * WARN_PERCENT / 100))
    run_case under-warn  $((b / 2))    0 "headroom=$((b - b / 2)) "          "WARN|meta-context-diet"
    run_case past-warn   $((warn + 1)) 0 "headroom=$((b - warn - 1)) .*"     ""
    run_case past-warn-w $((warn + 1)) 0 "WARN:.*past ${WARN_PERCENT}%"     "STATUS=FAIL"
    run_case at-budget   "$b"          0 "headroom=0 "                       "STATUS=FAIL"
    run_case over-budget $((b + 1))    1 "meta-context-diet"                 ""
    run_case over-head   $((b + 1))    1 "headroom=-1 "                      ""

    echo "self-test: $((st_total - st_bad))/$st_total cases behaved as expected"
    [ "$st_bad" -eq 0 ]
}

if [ "$MODE" = self ]; then
    echo "=== Claude global context budget: self-test ==="
    self_test
    exit $?
fi

cd "$CHEZMOI_DIR" || exit 1
echo "=== Claude global context budget ==="
check_total_budget
check_per_file_cap
check_repo_specific_markers
check_frontmatter_validity

echo
echo "=== Summary ==="
echo "PASS=${pass_count} FAIL=${fail_count}"
if (( fail_count > 0 )); then
    echo "STATUS=FAIL"
    exit 1
fi
echo "STATUS=PASS"
exit 0
