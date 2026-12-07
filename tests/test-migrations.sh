#!/usr/bin/env bash
# check() evals its condition string later, so the single quotes are on
# purpose (SC2016) and variables read only there look unused (SC2034).
# shellcheck disable=SC2016,SC2034
# Regression test: migrations/migrate.sh (the per-machine migration runner) and
# every migration under migrations/.
#
# What is being protected
# ------------------------
# - Every migration carries the metadata that traces it to the commit and the
#   issue/PR that required it, an OS scope, and an expiry date (validate).
# - Pruning: a migration past its expiry date fails this test, so it gets
#   deleted from the repo instead of being kept forever (tripwire), and the
#   runner never offers an expired one.
# - The runner offers a migration only when its OS matches, it is not expired,
#   this machine has not applied or declined it, and its own check says there
#   is something to do. y applies and records, n records a decline, anything
#   else (or end of input) asks again next time.
# - A failing check or apply is reported and leaves no record.
# - Each migration's check is false on a clean home, true once its leftovers
#   are planted, and false again after apply; a second apply is a no-op.
#
# How
# ---
# A scratch HOME, state file and fake clock (MIGRATIONS_TODAY). uv, mise and
# launchctl are stubs on PATH backed by small text databases, so no real tool
# is touched. Runner behaviour is checked on fixture migrations in a scratch
# MIGRATIONS_DIR; the real migrations are checked in place.
#
# Usage: tests/test-migrations.sh
#   MIGRATIONS_BASH=/bin/bash tests/test-migrations.sh   # macOS: run under bash 3.2

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(dirname "$SCRIPT_DIR")"
MIG_DIR="$REPO_DIR/migrations"
RUNNER="$MIG_DIR/migrate.sh"

RED=$'\033[0;31m'; GREEN=$'\033[0;32m'; NC=$'\033[0m'
failures=0
assertions=0
pass() { assertions=$((assertions + 1)); echo "${GREEN}✓${NC} $1"; }
fail() { assertions=$((assertions + 1)); echo "${RED}✗${NC} $1"; failures=$((failures + 1)); }
check() { if eval "$2"; then pass "$1"; else fail "$1"; return 1; fi; }

[ -f "$RUNNER" ] || { fail "runner not found at $RUNNER"; exit 1; }

fx=$(mktemp -d) || { echo 'mktemp failed' >&2; exit 1; }
if [ -z "$fx" ] || [ ! -d "$fx" ]; then echo 'bad sandbox dir' >&2; exit 1; fi
trap 'rm -rf "$fx"' EXIT

REAL_PATH="$PATH"
export HOME="$fx/home"
export MIGRATIONS_STATE="$fx/state.tsv"
export STUB_DB="$fx/db"
# The colour tests set these per case; an ambient value (tmux exports
# FORCE_COLOR=3, dot_tmux.conf) would otherwise decide them.
unset FORCE_COLOR NO_COLOR
mkdir -p "$HOME" "$STUB_DB" "$fx/bin"

# ── Stubs ──────────────────────────────────────────────────────────────────────
cat >"$fx/bin/uv" <<'EOF'
#!/usr/bin/env bash
db="$STUB_DB/uv"; touch "$db"
case "$1 $2" in
  "tool list") cat "$db" ;;
  "tool uninstall") grep -v "^$3 " "$db" >"$db.n"; mv "$db.n" "$db"; echo "uv uninstall $3" >>"$STUB_DB/log" ;;
  *) exit 2 ;;
esac
EOF
cat >"$fx/bin/mise" <<'EOF'
#!/usr/bin/env bash
db="$STUB_DB/mise"; touch "$db"
[ "$1 $2" = "uninstall --all" ] || exit 2
if [ "$3" = "--dry-run-code" ]; then
  grep -qx "$4" "$STUB_DB/mise-error" 2>/dev/null && exit 2
  grep -qx "$4" "$db" && exit 1; exit 0
fi
grep -vx "$3" "$db" >"$db.n"; mv "$db.n" "$db"; echo "mise uninstall $3" >>"$STUB_DB/log"
EOF
cat >"$fx/bin/launchctl" <<'EOF'
#!/usr/bin/env bash
db="$STUB_DB/launchctl"; touch "$db"
label="${2##*/}"
case "$1" in
  print) grep -qx "$label" "$db" ;;
  bootout) grep -qx "$label" "$STUB_DB/launchctl-fail" 2>/dev/null && exit 5
           grep -qx "$label" "$db" || exit 3
           grep -vx "$label" "$db" >"$db.n"; mv "$db.n" "$db"; echo "launchctl bootout $label" >>"$STUB_DB/log" ;;
  *) exit 2 ;;
esac
EOF
chmod +x "$fx/bin/uv" "$fx/bin/mise" "$fx/bin/launchctl"
export PATH="$fx/bin:$REAL_PATH"
for t in uv mise launchctl; do
    [ "$(command -v "$t")" = "$fx/bin/$t" ] || { fail "stub $t is not first on PATH"; exit 1; }
done

SH="${MIGRATIONS_BASH:-bash}"
echo "interpreter: $("$SH" -c 'echo "$BASH $BASH_VERSION"')"
runner() { "$SH" "$RUNNER" "$@"; }

# ── Static: the real migrations ────────────────────────────────────────────────
echo "--- real migrations: metadata and expiry"
out=$(MIGRATIONS_TODAY="$(date +%F)" runner validate 2>&1); rc=$?
check "validate passes on migrations/" '[ $rc -eq 0 ]' || echo "$out"
out=$(MIGRATIONS_TODAY="$(date +%F)" runner expired 2>&1); rc=$?
check "no migration is past its expiry date (delete expired ones)" '[ $rc -eq 0 ]' || echo "$out"
n_real=$(find "$MIG_DIR" -maxdepth 1 -name '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]-*.sh' | wc -l)
check "migrations/ holds at least one migration ($n_real)" '[ "$n_real" -gt 0 ]'

# macOS runs /bin/bash 3.2 when Homebrew bash is not first on PATH. The macOS
# CI job runs this test under it; this grep catches the common bash 4+
# constructs on Linux too.
b4=$(grep -nE '\b(mapfile|readarray|declare -A|local -A|typeset -A)\b|\$\{[a-zA-Z_]+(,,|\^\^)\}|\|&|"\$\{!PENDING' "$MIG_DIR"/*.sh || true)
check "no bash 4+ construct in migrations/ (bash 3.2 on macOS)" '[ -z "$b4" ]' || echo "$b4"

# ── Fixture migrations for runner behaviour ────────────────────────────────────
FIX="$fx/m"
mkdir -p "$FIX"
cp "$MIG_DIR/migrate.sh" "$MIG_DIR/lib.sh" "$FIX/"

# mkfix <id> <os> <check-exit> <expires> [apply-exit]
mkfix() {
    cat >"$FIX/$1.sh" <<EOF
#!/usr/bin/env bash
# description: fixture $1
# os: $2
# commit: laurigates/dotfiles@0123456789ab
# refs: laurigates/dotfiles#1
# added: 2026-01-01
# expires: $4
case "\${1:-}" in
  check) echo "found thing-$1"; exit $3 ;;
  apply) touch "$fx/applied-$1"; exit ${5:-0} ;;
  *) exit 2 ;;
esac
EOF
}
mkfix 2026-01-01-a any 0 2027-01-01
mkfix 2026-01-02-b darwin 0 2027-01-01
mkfix 2026-01-03-c any 1 2027-01-01
mkfix 2026-01-04-d any 0 2026-06-01

export MIGRATIONS_DIR="$FIX" MIGRATIONS_TODAY=2026-12-01
fresh() { rm -f "$MIGRATIONS_STATE" "$fx"/applied-*; }

echo "--- runner: discovery"
fresh
check "linux: one pending (a); darwin-only, nothing-to-do and expired skipped" '[ "$(MIGRATIONS_OS=linux runner count)" = 1 ]'
check "darwin: two pending (a, b)" '[ "$(MIGRATIONS_OS=darwin runner count)" = 2 ]'
out=$(MIGRATIONS_OS=darwin runner list)
check "list shows description, check output, commit URL and issue URL" \
    'grep -q "fixture 2026-01-01-a" <<<"$out" && grep -q "found thing-2026-01-01-a" <<<"$out" && grep -q "https://github.com/laurigates/dotfiles/commit/0123456789ab" <<<"$out" && grep -q "https://github.com/laurigates/dotfiles/issues/1" <<<"$out"'
check "list omits the expired migration" '! grep -q 2026-01-04-d <<<"$out"'
check "piped list output has no colour codes" '! grep -q $'"'"'\033\['"'"' <<<"$out"'
out=$(FORCE_COLOR=1 MIGRATIONS_OS=darwin runner list)
check "FORCE_COLOR colours piped list output" 'grep -q $'"'"'\033\['"'"' <<<"$out"'
out=$(NO_COLOR=1 FORCE_COLOR=1 MIGRATIONS_OS=darwin runner list)
check "NO_COLOR wins over FORCE_COLOR" '! grep -q $'"'"'\033\['"'"' <<<"$out"'
out=$(runner expired); rc=$?
check "expired exits 1 and names the expired fixture" '[ $rc -eq 1 ] && grep -q 2026-01-04-d <<<"$out"'

echo "--- runner: prompts"
fresh
printf 'n\ny\n' | MIGRATIONS_OS=darwin runner run >/dev/null; rc=$?
check "run exits 0" '[ $rc -eq 0 ]'
check "n: a not applied" '[ ! -e "$fx/applied-2026-01-01-a" ]'
check "y: b applied" '[ -e "$fx/applied-2026-01-02-b" ]'
check "state records a declined and b applied" \
    'grep -q "^2026-01-01-a	declined	2026-12-01" "$MIGRATIONS_STATE" && grep -q "^2026-01-02-b	applied	2026-12-01" "$MIGRATIONS_STATE"'
check "nothing pending after both are recorded" '[ "$(MIGRATIONS_OS=darwin runner count)" = 0 ]'

fresh
printf 's\n' | MIGRATIONS_OS=darwin runner run >/dev/null
check "s and end of input record nothing" '[ ! -s "$MIGRATIONS_STATE" ] && [ ! -e "$fx/applied-2026-01-01-a" ]'
check "skipped migrations are offered again" '[ "$(MIGRATIONS_OS=darwin runner count)" = 2 ]'

echo "--- runner: failures"
mkfix 2026-01-05-e any 3 2027-01-01
fresh
out=$(MIGRATIONS_OS=linux runner list 2>&1); rc=$?
check "a check exiting other than 0/1 fails list and is named" '[ $rc -ne 0 ] && grep -q 2026-01-05-e <<<"$out"'
rm "$FIX/2026-01-05-e.sh"
mkfix 2026-01-06-f any 0 2027-01-01 1
fresh
printf 'n\ny\n' | MIGRATIONS_OS=linux runner run >/dev/null 2>&1; rc=$?
check "a failed apply fails run" '[ $rc -ne 0 ]'
check "a failed apply is not recorded" '! grep -q "^2026-01-06-f" "$MIGRATIONS_STATE"'
rm "$FIX/2026-01-06-f.sh"

echo "--- runner: validate control"
cp "$FIX/2026-01-01-a.sh" "$FIX/2026-01-07-g.sh"
sed -i.bak '/^# commit:/d' "$FIX/2026-01-07-g.sh" && rm -f "$FIX/2026-01-07-g.sh.bak"
out=$(runner validate 2>&1); rc=$?
check "validate fails on a migration without commit:" '[ $rc -ne 0 ] && grep -q 2026-01-07-g <<<"$out"'
rm "$FIX/2026-01-07-g.sh"

unset MIGRATIONS_DIR

# ── Real migrations: behaviour in the sandbox ──────────────────────────────────
echo "--- real migrations: nothing to do on a clean home"
for m in "$MIG_DIR"/[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]-*.sh; do
    "$SH" "$m" check >/dev/null 2>&1; rc=$?
    check "$(basename "$m" .sh): check exits 1 on a clean home" '[ $rc -eq 1 ]'
done

mig() { "$SH" "$MIG_DIR/$1.sh" "${@:2}"; }
# cycle <id> <what>: check true, apply, check false, apply again is a no-op.
cycle() {
    local id=$1
    mig "$id" check >/dev/null 2>&1; local c1=$?
    mig "$id" apply >/dev/null 2>&1; local a1=$?
    mig "$id" check >/dev/null 2>&1; local c2=$?
    mig "$id" apply >/dev/null 2>&1; local a2=$?
    check "$id: check 0, apply 0, check 1, apply again 0 ($c1 $a1 $c2 $a2)" \
        '[ "$c1 $a1 $c2 $a2" = "0 0 1 0" ]'
}

echo "--- real migrations: plant, apply, re-check"
id=2026-10-17-remove-repo-meta-from-home
echo '{}' >"$HOME/renovate.json5"; echo x >"$HOME/macos-settings.toml"
mkdir -p "$HOME/nixos"; cp "$REPO_DIR/nixos/flake.nix" "$HOME/nixos/flake.nix"
cycle "$id"
check "$id: all three removed" '[ ! -e "$HOME/renovate.json5" ] && [ ! -e "$HOME/macos-settings.toml" ] && [ ! -e "$HOME/nixos" ]'
mkdir -p "$HOME/nixos"; echo mine >"$HOME/nixos/notes.txt"
mig "$id" check >/dev/null; rc=$?
check "$id: a ~/nixos without flake.nix is not ours and is left alone" '[ $rc -eq 1 ] && [ -e "$HOME/nixos/notes.txt" ]'
echo '{}' >"$HOME/nixos/flake.nix"
mig "$id" check >/dev/null; rc=$?
check "$id: a ~/nixos with flake.nix plus a file the repo lacks is left alone" '[ $rc -eq 1 ] && [ -e "$HOME/nixos/notes.txt" ]'
rm -rf "$HOME/nixos"; mkdir -p "$HOME/nixos/modules"
cp "$REPO_DIR/nixos/flake.nix" "$HOME/nixos/flake.nix"; echo edited >"$HOME/nixos/modules/networking.nix"
mig "$id" check >/dev/null; rc=$?
check "$id: a ~/nixos with a locally edited repo file is left alone" '[ $rc -eq 1 ] && [ -e "$HOME/nixos/modules/networking.nix" ]'
cp "$REPO_DIR/nixos/modules/networking.nix" "$HOME/nixos/modules/networking.nix"
mig "$id" apply >/dev/null; rc=$?
check "$id: a ~/nixos identical to repo files is removed" '[ $rc -eq 0 ] && [ ! -e "$HOME/nixos" ]'
if [ "$(id -u)" -ne 0 ]; then
    echo '{}' >"$HOME/renovate.json5"; chmod a-w "$HOME"
    mig "$id" apply >/dev/null 2>&1; rc=$?
    chmod u+w "$HOME"
    check "$id: a removal that fails fails apply" '[ $rc -ne 0 ] && [ -e "$HOME/renovate.json5" ]'
    rm -f "$HOME/renovate.json5"
else
    echo "skip: removal-failure case (root can remove from a read-only directory)"
fi

id=2026-11-04-remove-launchagents-on-linux
la="$HOME/Library/LaunchAgents"; mkdir -p "$la"
for n in notunes kitty-snapshot reclaim; do echo plist >"$la/com.lgates.$n.plist"; done
cycle "$id"
check "$id: ~/Library removed once empty" '[ ! -e "$HOME/Library" ]'
mkdir -p "$la"; echo plist >"$la/com.lgates.notunes.plist"; echo other >"$la/org.example.other.plist"
mig "$id" apply >/dev/null
check "$id: a foreign plist and its directory stay" '[ -e "$la/org.example.other.plist" ] && [ ! -e "$la/com.lgates.notunes.plist" ]'
rm -rf "$HOME/Library"

id=2026-11-12-remove-kitty-show-image-skill
mkdir -p "$HOME/.claude/skills/kitty-show-image" "$HOME/.claude/skills/telegram"
echo x >"$HOME/.claude/skills/kitty-show-image/SKILL.md"
cycle "$id"
check "$id: other skills stay" '[ -d "$HOME/.claude/skills/telegram" ] && [ ! -e "$HOME/.claude/skills/kitty-show-image" ]'

id=2026-12-03-remove-podio-ticket-updates-skill
mkdir -p "$HOME/.claude/skills/podio-ticket-updates" "$HOME/.claude/skills/telegram"
echo x >"$HOME/.claude/skills/podio-ticket-updates/SKILL.md"
cycle "$id"
check "$id: other skills stay" '[ -d "$HOME/.claude/skills/telegram" ] && [ ! -e "$HOME/.claude/skills/podio-ticket-updates" ]'

id=2026-11-12-uninstall-telegram-send
echo "telegram-send v0.39.2" >"$STUB_DB/uv"; echo "pipx:telegram-send" >"$STUB_DB/mise"
mkdir -p "$HOME/.config" "$HOME/Library/Application Support"
echo t >"$HOME/.config/telegram-send.conf"; echo t >"$HOME/Library/Application Support/telegram-send.conf"
cycle "$id"
check "$id: uv tool, mise tool and both config files gone" \
    '[ ! -s "$STUB_DB/uv" ] && [ ! -s "$STUB_DB/mise" ] && [ ! -e "$HOME/.config/telegram-send.conf" ] && [ ! -e "$HOME/Library/Application Support/telegram-send.conf" ]'
rm -rf "$HOME/Library" "$HOME/.config"

id=2026-11-25-uninstall-pal-mcp-server
printf 'pal-mcp-server v9.8.0\npalaver-mcp-server v10.0.0\n' >"$STUB_DB/uv"
cycle "$id"
check "$id: palaver-mcp-server stays installed" '[ "$(cat "$STUB_DB/uv")" = "palaver-mcp-server v10.0.0" ]'
: >"$STUB_DB/uv"

id=2026-11-30-uninstall-palaver-mcp-server
printf 'palaver-mcp-server v13.0.0\nruff v0.14.0\n' >"$STUB_DB/uv"
cycle "$id"
check "$id: other uv tools stay installed" '[ "$(cat "$STUB_DB/uv")" = "ruff v0.14.0" ]'
: >"$STUB_DB/uv"

id=2026-09-04-uninstall-vectorcode
echo "vectorcode v0.7.20" >"$STUB_DB/uv"; echo "pipx:vectorcode" >"$STUB_DB/mise"
cycle "$id"
check "$id: both installs gone" '[ ! -s "$STUB_DB/uv" ] && [ ! -s "$STUB_DB/mise" ]'
echo "pipx:vectorcode" >"$STUB_DB/mise-error"
mig "$id" check >/dev/null 2>&1; rc=$?
check "$id: a mise error fails check with 2 (reported, not guessed)" '[ $rc -eq 2 ]'
echo "pipx:vectorcode" >"$STUB_DB/mise"
mig "$id" apply >/dev/null 2>&1; rc=$?
check "$id: a mise error fails apply" '[ $rc -ne 0 ] && grep -qx pipx:vectorcode "$STUB_DB/mise"'
: >"$STUB_DB/mise"
rm -f "$STUB_DB/mise-error"

id=2026-11-25-retire-routine-launchagents
mkdir -p "$la"
for n in plugins-audit branch-audit worktree-audit fvh-triage ai-review-runaway; do
    ln -s "$fx/gone/com.lgates.$n.plist" "$la/com.lgates.$n.plist"
done
printf 'com.lgates.fvh-triage\ncom.lgates.nblm-audit\n' >"$STUB_DB/launchctl"
cycle "$id"
check "$id: dangling symlinks removed, fvh-triage booted out" \
    '[ -z "$(find "$la" -name "com.lgates.*")" ] && grep -q "launchctl bootout com.lgates.fvh-triage" "$STUB_DB/log"'
check "$id: nblm-audit (not yet retired) stays loaded" 'grep -qx com.lgates.nblm-audit "$STUB_DB/launchctl"'
echo com.lgates.branch-audit >"$STUB_DB/launchctl"; echo com.lgates.branch-audit >"$STUB_DB/launchctl-fail"
echo plist >"$la/com.lgates.branch-audit.plist"
mig "$id" apply >/dev/null 2>&1; rc=$?
check "$id: a failed bootout fails apply and keeps the plist" '[ $rc -ne 0 ] && [ -e "$la/com.lgates.branch-audit.plist" ]'
rm -f "$STUB_DB/launchctl-fail"
: >"$STUB_DB/launchctl"; rm -rf "$HOME/Library"

id=2026-11-26-move-api-tokens-to-fnox
echo 'export X=1' >"$HOME/.api_tokens"
mig "$id" check >/dev/null; rc=$?
check "$id: check 0 while ~/.api_tokens exists" '[ $rc -eq 0 ]'
rm -f "$HOME/.api_tokens"
: >"$HOME/.api_tokens"
mig "$id" apply >/dev/null 2>&1; rc=$?
check "$id: an empty ~/.api_tokens is removed and apply succeeds" '[ $rc -eq 0 ] && [ ! -e "$HOME/.api_tokens" ]'
mig "$id" check >/dev/null; rc=$?
check "$id: check 1 after the empty file is removed" '[ $rc -ne 0 ]'

echo
if [ "$failures" -gt 0 ]; then
    echo "${RED}FAIL: $failures of $assertions assertion(s)${NC}"
    exit 1
fi
echo "${GREEN}PASS: test-migrations ($assertions assertions)${NC}"
