#!/usr/bin/env bash
# Regression test: ai-quota normalizes CodexBar usage JSON and the Suno
# snapshot into one row per quota window, and reports a failing provider
# without losing the others.
#
# codexbar and fnox are stubs on PATH; nothing reaches the network. The
# codexbar stub answers from canned payloads keyed on --provider (an error
# payload and exit 3 for the provider named in STUB_FAIL), records its
# environment so the OpenCode Go key injection can be checked, and exits 97 on
# an unexpected provider.
#
# Checked here:
#   Rows       claude primary/secondary become 5h and weekly rows with percent
#              and reset time; an array-wrapped payload is accepted.
#   Error      a provider whose payload carries "error" yields an error row and
#              exit 1, while the other providers still print.
#   Key        opencodego gets OPENCODE_API_KEY from fnox when not exported, and
#              no other provider sees it; a missing key is an error row.
#   Suno       no snapshot is an error row; suno-import rejects non-Suno JSON
#              and stores a valid payload; the row is monthly, used% rounded.
#   Table      text output has a header and one line per row.
#   Usage      an unknown provider exits 2.
#
# Usage: tests/test-ai-quota.sh

set -uo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_DIR="$(dirname "$SCRIPT_DIR")"
SCRIPT="$REPO_DIR/dot_local/bin/executable_ai-quota"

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

TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/bin"

cat >"$TMP/bin/codexbar" <<'STUB'
#!/usr/bin/env bash
provider=""
while [[ $# -gt 0 ]]; do
  [[ "$1" == "--provider" ]] && provider="$2"
  shift
done
printf '%s %s\n' "$provider" "${OPENCODE_API_KEY:-<unset>}" >>"$STUB_LOG"
if [[ "$provider" == "${STUB_FAIL:-}" ]]; then
  printf '{"provider":"%s","error":{"message":"not logged in"}}\n' "$provider"; exit 3
fi
case "$provider" in
  claude) cat <<'JSON'
{"provider":"claude","usage":{"primary":{"usedPercent":28,"windowMinutes":300,"resetsAt":"2026-12-02T19:15:00Z"},"secondary":{"usedPercent":59.6,"windowMinutes":10080,"resetsAt":"2026-12-05T17:00:00Z"},"tertiary":null,"identity":{"loginMethod":"max"}}}
JSON
  ;;
  antigravity) cat <<'JSON'
[{"provider":"antigravity","usage":{"primary":{"usedPercent":10,"windowMinutes":10080,"resetsAt":"2026-12-07T00:00:00Z"}}}]
JSON
  ;;
  opencodego) echo '{"provider":"opencodego","usage":{"primary":{"usedPercent":5,"windowMinutes":300,"resetsAt":null}}}' ;;
  *) exit 97 ;;
esac
STUB
cat >"$TMP/bin/fnox" <<'STUB'
#!/usr/bin/env bash
[[ "$1 $2" == "get OPENCODE_API_KEY" && -n "${STUB_FNOX_KEY:-}" ]] || exit 1
printf '%s\n' "$STUB_FNOX_KEY"
STUB
chmod +x "$TMP/bin/codexbar" "$TMP/bin/fnox"

export PATH="$TMP/bin:$PATH"
export AI_QUOTA_CACHE_DIR="$TMP/cache"
export STUB_LOG="$TMP/codexbar.log"
unset OPENCODE_API_KEY

check "stub codexbar is the one on PATH" test "$(command -v codexbar)" = "$TMP/bin/codexbar"

# Rows
out="$("$SCRIPT" --json -p claude -p antigravity)"; rc=$?
check "Rows: exit 0 when all providers answer" test "$rc" -eq 0
check "Rows: claude 5h row" jq -e '.[] | select(.provider=="claude" and .window=="5h" and .used_percent==28 and .resets_at=="2026-12-02T19:15:00Z")' <<<"$out" >/dev/null
check "Rows: claude weekly row" jq -e '.[] | select(.provider=="claude" and .window=="weekly" and .used_percent==59.6)' <<<"$out" >/dev/null
check "Rows: null tertiary is skipped" test "$(jq '[.[] | select(.provider=="claude")] | length' <<<"$out")" -eq 2
check "Rows: array-wrapped payload accepted" jq -e '.[] | select(.provider=="antigravity" and .window=="weekly")' <<<"$out" >/dev/null

# Error
out="$(STUB_FAIL=antigravity "$SCRIPT" --json -p antigravity -p claude)"; rc=$?
check "Error: exit 1 when a provider fails" test "$rc" -eq 1
check "Error: antigravity error row carries the message" jq -e '.[] | select(.provider=="antigravity" and .error=="not logged in")' <<<"$out" >/dev/null
check "Error: claude still reported" jq -e '.[] | select(.provider=="claude" and .window=="5h")' <<<"$out" >/dev/null

# Key
: >"$STUB_LOG"
out="$(STUB_FNOX_KEY=sk-test-go "$SCRIPT" --json -p claude -p opencodego)"; rc=$?
check "Key: exit 0 with fnox key" test "$rc" -eq 0
check "Key: opencodego got the fnox key" grep -qx 'opencodego sk-test-go' "$STUB_LOG"
check "Key: claude did not see the key" grep -qx 'claude <unset>' "$STUB_LOG"
check "Key: opencodego row" jq -e '.[] | select(.provider=="opencodego" and .used_percent==5)' <<<"$out" >/dev/null
: >"$STUB_LOG"
out="$("$SCRIPT" --json -p opencodego)"; rc=$?
check "Key: missing key exits 1" test "$rc" -eq 1
check "Key: missing key error row" jq -e '.[0].error | test("OPENCODE_API_KEY not set")' <<<"$out" >/dev/null
check "Key: codexbar not called without a key" test ! -s "$STUB_LOG"

# Suno
out="$("$SCRIPT" --json -p suno)"; rc=$?
check "Suno: no snapshot exits 1" test "$rc" -eq 1
check "Suno: no snapshot error row" jq -e '.[0].error | test("suno-import")' <<<"$out" >/dev/null
echo '{"foo":1}' | "$SCRIPT" suno-import >/dev/null 2>&1; rc=$?
check "Suno: import rejects non-Suno JSON" test "$rc" -eq 2
echo '{"suno_account":{"credits_remaining":2640,"monthly_limit":2500,"monthly_usage":150}}' | "$SCRIPT" suno-import >/dev/null; rc=$?
check "Suno: import accepts account-usage JSON" test "$rc" -eq 0
check "Suno: snapshot stamped" jq -e '.fetched_at' "$TMP/cache/suno.json" >/dev/null
out="$("$SCRIPT" --json -p suno)"; rc=$?
check "Suno: exit 0 with snapshot" test "$rc" -eq 0
check "Suno: monthly row, 6% used" jq -e '.[0] | select(.window=="monthly" and .used_percent==6 and (.note | test("2640 credits left")))' <<<"$out" >/dev/null

# Table
out="$("$SCRIPT" -p claude -p suno)"
check "Table: header" grep -q '^PROVIDER  *WINDOW  *USED  *RESETS  *NOTE' <<<"$out"
check "Table: one line per row" test "$(wc -l <<<"$out")" -eq 4
check "Table: percent formatted" grep -q 'claude  *weekly  *59%' <<<"$out"

# Usage
"$SCRIPT" -p nope >/dev/null 2>&1; rc=$?
check "Usage: unknown provider exits 2" test "$rc" -eq 2

if [[ $fails -gt 0 ]]; then
  printf '%d/%d checks failed\n' "$fails" "$checks"
  exit 1
fi
printf 'PASS: test-ai-quota (%d checks)\n' "$checks"
