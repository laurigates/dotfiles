#!/usr/bin/env bash
# Regression test: telegram-notify, telegram-ask and telegram-poll exit 2 when
# TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID is unset, as their headers document
# (#597).
#
# They guarded the variables with `: "${VAR:?...}"`, which makes bash exit with
# its own status, 1, rather than 2. (The 126 reported in #597 came from running
# the chezmoi source file, which has no x bit, directly.) For
# telegram-ask and telegram-poll, 1 is the documented TIMEOUT code, so a
# missing token read as "the user did not answer".
#
# fnox and curl are stubs on PATH: fnox finds nothing, so the keychain fallback
# leaves the variables empty, and curl logs any call so the test can show none
# was made. Nothing reaches the network or the real keychain.
#
# Usage: tests/test-telegram-config-exit.sh

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
BIN_DIR="$(dirname "$SCRIPT_DIR")/dot_local/bin"

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/bin"
printf '#!/usr/bin/env bash\nexit 1\n' >"$WORK/bin/fnox"
# shellcheck disable=SC2016  # the stub body is literal script text
printf '#!/usr/bin/env bash\nprintf "%%s\\n" "$*" >>"$CURL_LOG"\nexit 97\n' >"$WORK/bin/curl"
chmod +x "$WORK/bin/fnox" "$WORK/bin/curl"
export PATH="$WORK/bin:$PATH"
export CURL_LOG="$WORK/curl.log"

checks=0
fails=0
check() {
    local desc="$1"
    shift
    checks=$((checks + 1))
    if ! "$@"; then
        printf 'FAIL: %s\n' "$desc"
        fails=$((fails + 1))
    fi
}

check "fnox resolves to the stub" test "$(command -v fnox)" = "$WORK/bin/fnox"
check "curl resolves to the stub" test "$(command -v curl)" = "$WORK/bin/curl"

# run <tool> <unset var> [args...]: run the tool with one variable unset and
# the other set; prints the exit code, output to $WORK/out.
run() {
    local tool="$1" missing="$2" rc
    shift 2
    : >"$CURL_LOG"
    (
        export TELEGRAM_BOT_TOKEN="000000-fake" TELEGRAM_CHAT_ID="-100123"
        unset "$missing"
        # Through bash: chezmoi sets the mode from the executable_ prefix, and
        # a source file without the x bit exits 126 when run directly.
        bash "$BIN_DIR/executable_$tool" "$@" </dev/null >"$WORK/out" 2>&1
    )
    rc=$?
    echo "$rc"
}

for case in "telegram-notify|hello" "telegram-ask|Proceed?" "telegram-poll|Pick|A|B"; do
    IFS='|' read -r tool a1 a2 a3 <<<"$case"
    args=("$a1")
    [ -n "${a2:-}" ] && args+=("$a2" "$a3")
    for var in TELEGRAM_BOT_TOKEN TELEGRAM_CHAT_ID; do
        rc="$(run "$tool" "$var" "${args[@]}")"
        check "$tool without $var: exit 2 (got $rc)" test "$rc" = 2
        check "$tool without $var: names the variable" grep -qF "$var not set" "$WORK/out"
        check "$tool without $var: curl not called" test ! -s "$CURL_LOG"
    done
done

printf '%d checks, %d failed\n' "$checks" "$fails"
[[ "$fails" -eq 0 ]]
