#!/usr/bin/env bash
# Regression test for scripts/api-keys.sh (`just -g key-check` / `key-rotate`).
#
# Contract:
#   check    OK, REJECTED, EXPIRING and MISSING keys; exit 1 unless all are fine.
#            In a cloud session it sends no key and never calls gcloud or fnox.
#   rotate   tests the key first (a rejected key changes nothing), stores it,
#            reads it back, records metadata, sets GitHub secrets, then disables
#            older versions. Saved --repos/--manual are reused. Same key again
#            stores no second version.
#   Secrecy  no key value in any output or in any command's argv.
#
# gcloud, fnox, gh and curl are stubs on PATH backed by files in a temp dir.

set -uo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SCRIPT="$REPO_DIR/scripts/api-keys.sh"
RUN_BASH="${API_KEYS_BASH:-bash}"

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
has() { grep -qF -- "$2" "$1"; }
hasnt() { ! grep -qF -- "$2" "$1"; }

WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
mkdir -p "$WORK/bin" "$WORK/fnox"
export WORK KEY_ADC_FILE="$WORK/adc.json" FNOX_CONFIG_DIR="$WORK/fnox"
unset CLAUDE_CODE_REMOTE
echo '{}' >"$KEY_ADC_FILE"
cp "$REPO_DIR/private_dot_config/fnox/config.toml" "$WORK/fnox/config.toml"
echo '[secrets]' >"$WORK/fnox/local.toml"

# State: $WORK/gsm/<id>/<n> holds version n; <n>.off marks it disabled;
# <id>/ann is the annotations JSON.
cat >"$WORK/bin/gcloud" <<'STUB'
#!/usr/bin/env bash
echo "gcloud $*" >>"$WORK/argv"
[[ "$GOOGLE_APPLICATION_CREDENTIALS" == "$KEY_ADC_FILE" && "$CLOUDSDK_AUTH_CREDENTIAL_FILE_OVERRIDE" == "$KEY_ADC_FILE" && "$*" == *--project=proj* ]] || exit 9
shift
d="$WORK/gsm"
case "$1 $2" in
"versions add") n=$(($(ls "$d/$3" | grep -cE '^[0-9]+$') + 1)); cat >"$d/$3/$n" ;;
"versions list") for f in $(ls "$d/$3" | grep -E '^[0-9]+$' | sort -rn); do [[ -e "$d/$3/$f.off" ]] || echo "$f"; done ;;
"versions disable") for a; do case "$a" in --secret=*) : >"$d/${a#--secret=}/$3.off" ;; esac; done ;;
"describe "*) [[ -d "$d/$2" ]] || { echo "ERROR: NOT_FOUND: Secret [$2]" >&2; exit 1; }
    jq -n --slurpfile a "$d/$2/ann" '{annotations: $a[0]}' ;;
"create "*) mkdir -p "$d/$2"; echo '{}' >"$d/$2/ann" ;;
"update "*) for a; do [[ "$a" == --update-annotations=* ]] || continue
    a="${a#--update-annotations=^|^}"
    jq -n --arg a "$a" '$a | split("|") | map(split("=") | {(.[0]): .[1]}) | add' >"$d/$2/ann"; done ;;
*) exit 8 ;;
esac
STUB
cat >"$WORK/bin/fnox" <<'STUB'
#!/usr/bin/env bash
echo "fnox $*" >>"$WORK/argv"
[[ "$2" != GSM_PROJECT ]] || { echo proj; exit; }
id="$(tr 'A-Z_' 'a-z-' <<<"$2")"
n="$(ls "$WORK/gsm/$id" 2>/dev/null | grep -E '^[0-9]+$' | sort -n | tail -1)"
[[ -n "$n" ]] && cat "$WORK/gsm/$id/$n"
STUB
cat >"$WORK/bin/gh" <<'STUB'
#!/usr/bin/env bash
echo "gh $*" >>"$WORK/argv"
[[ "$*" != *owner/broken* ]] || exit 1
echo "$5 $(cat)" >>"$WORK/gh-set"
STUB
# 200 for keys starting "good" and for a request with no header (the cloud proxy).
cat >"$WORK/bin/curl" <<'STUB'
#!/usr/bin/env bash
echo "curl $*" >>"$WORK/argv"
cfg="$(cat)"
echo "$cfg" >>"$WORK/curl-config"
case "$cfg" in "" | *" good"*) printf 200 ;; *) printf "${CURL_BAD:-401}" ;; esac
STUB
chmod +x "$WORK"/bin/*
export PATH="$WORK/bin:$PATH"

reset() {
    rm -rf "$WORK/gsm" "$WORK/gh-set" "$WORK/argv" "$WORK/curl-config"
    mkdir -p "$WORK/gsm/openai-api-key" "$WORK/gsm/gemini-api-key"
    : >"$WORK/argv"
    printf good-openai-1 >"$WORK/gsm/openai-api-key/1"
    printf good-gemini-1 >"$WORK/gsm/gemini-api-key/1"
    echo '{}' | tee "$WORK/gsm/openai-api-key/ann" >"$WORK/gsm/gemini-api-key/ann"
}
# run NAME args...: stdin passes through; output to NAME.out, exit to $rc
run() {
    local name="$1"
    shift
    "$RUN_BASH" "$SCRIPT" "$@" >"$WORK/$name.out" 2>&1
    rc=$?
}

# ── check ──
reset
run ok check </dev/null
check "check: all good exits 0" test "$rc" = 0
check "check: finds both declared keys" test "$(grep -c ' OK ' "$WORK/ok.out")" = 2
check "check: keychain secrets are not listed" hasnt "$WORK/ok.out" TELEGRAM

printf bad >"$WORK/gsm/openai-api-key/1"
run bad check </dev/null
check "check: rejected key exits 1" test "$rc" = 1
check "check: rejected key is named" grep -qE 'OPENAI_API_KEY +REJECTED' "$WORK/bad.out"

reset
soon="$(date -v+5d +%F 2>/dev/null || date -d '+5 days' +%F)"
echo "{\"expires\":\"$soon\"}" >"$WORK/gsm/openai-api-key/ann"
echo '{"expires":"2999-01-01"}' >"$WORK/gsm/gemini-api-key/ann"
run soon check </dev/null
check "check: expiring key exits 1" test "$rc" = 1
check "check: expiring key is flagged" grep -qE "OPENAI_API_KEY +EXPIRING +$soon" "$WORK/soon.out"
check "check: far expiry is OK" grep -qE 'GEMINI_API_KEY +OK +2999-01-01' "$WORK/soon.out"

mkdir "$WORK/gsm/other-key"
printf x >"$WORK/gsm/other-key/1"
echo "{\"expires\":\"$soon\"}" >"$WORK/gsm/other-key/ann"
echo 'OTHER_KEY = { provider = "gsm", value = "other-key" }' >>"$WORK/fnox/local.toml"
run untested check OTHER_KEY </dev/null
check "check: expiring untestable key exits 1" test "$rc" = 1
check "check: expiring untestable key is flagged" has "$WORK/untested.out" EXPIRING
echo '[secrets]' >"$WORK/fnox/local.toml"

rm "$WORK/gsm/openai-api-key/1"
run missing check OPENAI_API_KEY </dev/null
check "check: missing key exits 1" test "$rc" = 1
check "check: missing key is flagged" has "$WORK/missing.out" MISSING

reset
CLAUDE_CODE_REMOTE=true run cloud check </dev/null
check "cloud check: exits 0" test "$rc" = 0
check "cloud check: no gcloud or fnox call" test "$(grep -cE '^(gcloud|fnox)' "$WORK/argv")" = 0
check "cloud check: sends no header" hasnt "$WORK/curl-config" header
CLAUDE_CODE_REMOTE=true run cloudrot rotate OPENAI_API_KEY <<<good-x
check "cloud rotate: refused" test "$rc" = 1

# ── rotate ──
reset
run rot rotate OPENAI_API_KEY --expires 2027-06-01 --repos owner/a,owner/b --manual "the NAS app" <<<good-openai-2
check "rotate: exits 0" test "$rc" = 0
check "rotate: new version stored exactly" test "$(cat "$WORK/gsm/openai-api-key/2")" = good-openai-2
check "rotate: old version disabled" test -e "$WORK/gsm/openai-api-key/1.off"
check "rotate: new version stays enabled" test ! -e "$WORK/gsm/openai-api-key/2.off"
check "rotate: secret set in both repos" test "$(cat "$WORK/gh-set")" = "$(printf 'owner/a good-openai-2\nowner/b good-openai-2')"
check "rotate: expiry saved" has "$WORK/gsm/openai-api-key/ann" 2027-06-01
check "rotate: says to revoke the old key" has "$WORK/rot.out" "- Revoke the old key"
check "rotate: manual copy listed" has "$WORK/rot.out" "the NAS app"
check "rotate: key not in output" hasnt "$WORK/rot.out" good-openai
check "rotate: key not in argv" hasnt "$WORK/argv" good-openai

rm "$WORK/gh-set"
run again rotate OPENAI_API_KEY <<<good-openai-3
check "rotate again: saved repos reused" test "$(grep -c good-openai-3 "$WORK/gh-set")" = 2
check "rotate again: old expiry not kept" has "$WORK/gsm/openai-api-key/ann" '"expires": "none"'
run same rotate OPENAI_API_KEY <<<good-openai-3
check "same key: exits 0" test "$rc" = 0
check "same key: no extra version" test ! -e "$WORK/gsm/openai-api-key/4"
check "same key: stays enabled" test ! -e "$WORK/gsm/openai-api-key/3.off"

reset
run reject rotate OPENAI_API_KEY <<<bad-key
check "rejected key: exits 1" test "$rc" = 1
check "rejected key: nothing stored or changed" test "$(grep -cE 'versions|update|create|^gh' "$WORK/argv")" = 0
CURL_BAD=503 run down rotate OPENAI_API_KEY <<<bad-key
check "provider down: exits 1" test "$rc" = 1
run spaces rotate OPENAI_API_KEY <<<'good key" x'
check "malformed key: exits 1" test "$rc" = 1

run ghfail rotate OPENAI_API_KEY --repos owner/broken,owner/a <<<good-openai-2
check "GitHub failure: exits 1" test "$rc" = 1
check "GitHub failure: names the repo" has "$WORK/ghfail.out" "not set in: owner/broken"
check "GitHub failure: does not say to revoke" hasnt "$WORK/ghfail.out" "- Revoke"
check "GitHub failure: other repo still set" has "$WORK/gh-set" "owner/a good-openai-2"

rm -rf "$WORK/gsm/gemini-api-key"
run create rotate GEMINI_API_KEY <<<good-gemini-9
check "new secret: exits 0" test "$rc" = 0
check "new secret: created and stored" test "$(cat "$WORK/gsm/gemini-api-key/1")" = good-gemini-9

run undeclared rotate OTHER_KEY <<<good-x
check "undeclared: exits 1" test "$rc" = 1
check "undeclared: prints the line to add" has "$WORK/undeclared.out" 'OTHER_KEY = { provider = "gsm", value = "other-key" }'

# ── the just recipes pass names and quoted options through ──
if command -v just >/dev/null; then
    mkdir -p "$WORK/home/scripts"
    # shellcheck disable=SC2016  # $a belongs to the stub
    printf '#!/bin/sh\nfor a; do echo "[$a]"; done\n' >"$WORK/home/scripts/api-keys.sh"
    out="$(HOME="$WORK/home" just -f "$REPO_DIR/private_dot_config/just/justfile" key-rotate K --manual "two words" 2>&1)"
    check "just key-rotate: arguments intact" test "$out" = "$(printf '[rotate]\n[K]\n[--manual]\n[two words]')"
    out="$(HOME="$WORK/home" just -f "$REPO_DIR/private_dot_config/just/justfile" key-check 2>&1)"
    check "just key-check: no arguments" test "$out" = "[check]"
fi

printf '%d checks, %d failed\n' "$checks" "$fails"
[[ "$fails" -eq 0 ]]
